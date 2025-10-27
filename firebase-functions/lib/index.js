"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserStats = exports.resetMonthlyUsage = exports.cleanupOldEvents = exports.onPrinterConnectionChanged = exports.onPrintJobUpdated = exports.onPrintJobCreated = exports.deleteUserData = exports.createUserProfile = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();
const db = admin.firestore();
// Trigger when a new user is created
exports.createUserProfile = functions.auth.user().onCreate(async (user) => {
    try {
        const userProfile = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || '',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            plan: 'free',
            connectionLimit: 1,
            monthlyPrintLimit: 100,
            monthlyUsage: {
                printed: 0,
                resetDate: admin.firestore.FieldValue.serverTimestamp()
            }
        };
        await db.collection('users').doc(user.uid).set(userProfile);
        console.log(`User profile created for ${user.email}`);
    }
    catch (error) {
        console.error('Error creating user profile:', error);
    }
});
// Trigger when a user is deleted
exports.deleteUserData = functions.auth.user().onDelete(async (user) => {
    try {
        const batch = db.batch();
        // Delete user profile
        batch.delete(db.collection('users').doc(user.uid));
        // Delete user's printers
        const printersSnapshot = await db.collection('printers').where('userId', '==', user.uid).get();
        printersSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        // Delete user's print jobs
        const jobsSnapshot = await db.collection('printJobs').where('userId', '==', user.uid).get();
        jobsSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        // Delete user's connections
        const connectionsSnapshot = await db.collection('connections').where('userId', '==', user.uid).get();
        connectionsSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`User data deleted for ${user.email}`);
    }
    catch (error) {
        console.error('Error deleting user data:', error);
    }
});
// Trigger when a print job is created
exports.onPrintJobCreated = functions.firestore
    .document('printJobs/{jobId}')
    .onCreate(async (snapshot, context) => {
    const job = snapshot.data();
    const jobId = context.params.jobId;
    try {
        // Update user's monthly usage
        const userRef = db.collection('users').doc(job.userId);
        await userRef.update({
            'monthlyUsage.printed': admin.firestore.FieldValue.increment(1)
        });
        // Update printer status
        await db.collection('printers').doc(job.printerId).update({
            status: 'busy',
            lastSeen: admin.firestore.FieldValue.serverTimestamp()
        });
        // Create event log
        await db.collection('events').add({
            type: 'job_created',
            jobId,
            userId: job.userId,
            printerId: job.printerId,
            data: {
                fileName: job.fileName,
                fileSize: job.fileSize
            },
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log(`Print job created: ${jobId}`);
    }
    catch (error) {
        console.error('Error processing print job creation:', error);
    }
});
// Trigger when a print job is updated
exports.onPrintJobUpdated = functions.firestore
    .document('printJobs/{jobId}')
    .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const jobId = context.params.jobId;
    // Check if status changed
    if (before.status !== after.status) {
        try {
            // If job completed or failed, update printer status
            if (after.status === 'completed' || after.status === 'failed') {
                await db.collection('printers').doc(after.printerId).update({
                    status: 'online',
                    lastSeen: admin.firestore.FieldValue.serverTimestamp()
                });
            }
            // Create event log
            await db.collection('events').add({
                type: 'job_updated',
                jobId,
                userId: after.userId,
                printerId: after.printerId,
                data: {
                    previousStatus: before.status,
                    newStatus: after.status,
                    progress: after.progress
                },
                timestamp: admin.firestore.FieldValue.serverTimestamp()
            });
            console.log(`Print job updated: ${jobId} - ${before.status} -> ${after.status}`);
        }
        catch (error) {
            console.error('Error processing print job update:', error);
        }
    }
});
// Trigger when a printer connection changes
exports.onPrinterConnectionChanged = functions.firestore
    .document('connections/{connectionId}')
    .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const connectionId = context.params.connectionId;
    try {
        // Check if connection status changed
        if (before.status !== after.status) {
            const batch = db.batch();
            // Update all printers for this connection
            const printersSnapshot = await db.collection('printers')
                .where('connectionId', '==', connectionId)
                .get();
            printersSnapshot.docs.forEach(doc => {
                const printerRef = doc.ref;
                const newStatus = after.status === 'online' ? 'online' : 'offline';
                batch.update(printerRef, {
                    status: newStatus,
                    lastSeen: admin.firestore.FieldValue.serverTimestamp()
                });
            });
            await batch.commit();
            // Create event log
            await db.collection('events').add({
                type: 'printer_connection_changed',
                connectionId,
                userId: after.userId,
                data: {
                    previousStatus: before.status,
                    newStatus: after.status,
                    printerCount: printersSnapshot.size
                },
                timestamp: admin.firestore.FieldValue.serverTimestamp()
            });
            console.log(`Connection status changed: ${connectionId} - ${before.status} -> ${after.status}`);
        }
    }
    catch (error) {
        console.error('Error processing connection change:', error);
    }
});
// Cleanup old events (run daily)
exports.cleanupOldEvents = functions.pubsub
    .schedule('0 2 * * *') // Run at 2 AM daily
    .timeZone('UTC')
    .onRun(async (context) => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const eventsSnapshot = await db.collection('events')
            .where('timestamp', '<', thirtyDaysAgo)
            .limit(500)
            .get();
        if (eventsSnapshot.empty) {
            console.log('No old events to cleanup');
            return;
        }
        const batch = db.batch();
        eventsSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`Cleaned up ${eventsSnapshot.size} old events`);
    }
    catch (error) {
        console.error('Error cleaning up old events:', error);
    }
});
// Reset monthly usage counters (run monthly)
exports.resetMonthlyUsage = functions.pubsub
    .schedule('0 0 1 * *') // Run at midnight on the 1st of every month
    .timeZone('UTC')
    .onRun(async (context) => {
    try {
        const usersSnapshot = await db.collection('users').get();
        const batch = db.batch();
        usersSnapshot.docs.forEach(doc => {
            batch.update(doc.ref, {
                'monthlyUsage.printed': 0,
                'monthlyUsage.resetDate': admin.firestore.FieldValue.serverTimestamp()
            });
        });
        await batch.commit();
        console.log(`Reset monthly usage for ${usersSnapshot.size} users`);
    }
    catch (error) {
        console.error('Error resetting monthly usage:', error);
    }
});
// HTTP function to get user statistics
exports.getUserStats = functions.https.onCall(async (data, context) => {
    // Verify user is authenticated
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const userId = context.auth.uid;
    try {
        // Get user's print jobs stats
        const jobsSnapshot = await db.collection('printJobs')
            .where('userId', '==', userId)
            .get();
        const stats = {
            totalJobs: jobsSnapshot.size,
            completedJobs: 0,
            failedJobs: 0,
            activeJobs: 0
        };
        jobsSnapshot.docs.forEach(doc => {
            const job = doc.data();
            switch (job.status) {
                case 'completed':
                    stats.completedJobs++;
                    break;
                case 'failed':
                case 'cancelled':
                    stats.failedJobs++;
                    break;
                case 'pending':
                case 'queued':
                case 'printing':
                    stats.activeJobs++;
                    break;
            }
        });
        // Get printer stats
        const printersSnapshot = await db.collection('printers')
            .where('userId', '==', userId)
            .get();
        const printerStats = {
            totalPrinters: printersSnapshot.size,
            onlinePrinters: 0
        };
        printersSnapshot.docs.forEach(doc => {
            const printer = doc.data();
            if (printer.status === 'online') {
                printerStats.onlinePrinters++;
            }
        });
        return Object.assign(Object.assign({}, stats), printerStats);
    }
    catch (error) {
        console.error('Error getting user stats:', error);
        throw new functions.https.HttpsError('internal', 'Unable to get user statistics');
    }
});
//# sourceMappingURL=index.js.map