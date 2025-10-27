// Debug script to test desktop client printer syncing
const admin = require('firebase-admin');

// Initialize Firebase Admin with the current project
try {
  admin.initializeApp({
    projectId: 'aicloudprinting'
  });
  
  console.log('🔥 Firebase Admin initialized');
} catch (error) {
  if (error.code === 'app/duplicate-app') {
    console.log('🔥 Using existing Firebase Admin instance');
  } else {
    console.error('❌ Firebase initialization failed:', error);
    process.exit(1);
  }
}

const db = admin.firestore();

async function checkPrinterSync() {
  console.log('🖨️ Checking printer sync status...');
  
  try {
    // Check printers collection
    const printersSnapshot = await db.collection('printers').get();
    console.log(`📊 Total printers in database: ${printersSnapshot.size}`);
    
    if (printersSnapshot.size > 0) {
      console.log('\n🖨️ Printers in database:');
      printersSnapshot.forEach(doc => {
        const data = doc.data();
        console.log(`  - ${data.name} (${data.status}) - User: ${data.userId} - Last seen: ${data.lastSeen}`);
      });
    } else {
      console.log('❌ No printers found in database');
      console.log('\n🔍 Possible issues:');
      console.log('1. Desktop client not authenticated properly');
      console.log('2. Printer registration not being called');
      console.log('3. Firestore security rules blocking writes');
    }
    
    // Check users collection
    const usersSnapshot = await db.collection('users').get();
    console.log(`\n👥 Total users in database: ${usersSnapshot.size}`);
    
    if (usersSnapshot.size > 0) {
      console.log('\n👤 Users in database:');
      usersSnapshot.forEach(doc => {
        const data = doc.data();
        console.log(`  - ${data.email || doc.id} - Plan: ${data.plan || 'unknown'}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error checking printer sync:', error);
  }
}

checkPrinterSync().then(() => {
  console.log('\n✅ Sync check complete');
  process.exit(0);
});