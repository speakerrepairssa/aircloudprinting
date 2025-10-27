// Check current printers in database
const admin = require('firebase-admin');

async function checkDatabase() {
  try {
    // Initialize with application default credentials (using Firebase CLI auth)
    if (!admin.apps.length) {
      admin.initializeApp({
        projectId: 'aicloudprinting'
      });
    }
    
    const db = admin.firestore();
    
    console.log('🔍 Checking database for printers...');
    
    // Check printers collection
    const printersSnapshot = await db.collection('printers').get();
    console.log(`📊 Total printers in database: ${printersSnapshot.size}`);
    
    if (printersSnapshot.size > 0) {
      console.log('\n🖨️ Printers found:');
      printersSnapshot.forEach(doc => {
        const data = doc.data();
        console.log(`  - ${data.name} (${data.status}) - User: ${data.userId} - Last seen: ${data.lastSeen}`);
      });
    } else {
      console.log('❌ No printers found in database');
    }
    
    // Check users collection  
    const usersSnapshot = await db.collection('users').get();
    console.log(`\n👥 Total users: ${usersSnapshot.size}`);
    
    if (usersSnapshot.size > 0) {
      console.log('\n👤 Users found:');
      usersSnapshot.forEach(doc => {
        const data = doc.data();
        console.log(`  - ${data.email || doc.id} - Plan: ${data.plan || 'unknown'}`);
      });
    }
    
    console.log('\n✅ Database check complete');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('Could not load the default credentials')) {
      console.log('💡 This script needs to run with Firebase authentication');
      console.log('💡 Try: firebase login first, or run from an authenticated environment');
    }
  }
}

checkDatabase().then(() => process.exit(0));