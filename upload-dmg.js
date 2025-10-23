const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require('./web-client/src/firebase/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'aicloudprinting.appspot.com'
});

async function uploadDMG() {
  try {
    const bucket = admin.storage().bucket();
    const filePath = '/Users/azammacair/Desktop/webcloudprint/desktop-client/releases/WebCloudPrint-Client-1.0.0.dmg';
    const destPath = 'downloads/WebCloudPrint-Client-1.0.0.dmg';
    
    console.log('Starting upload...');
    console.log(`File: ${filePath}`);
    console.log(`Destination: gs://aicloudprinting.appspot.com/${destPath}`);
    
    // Upload file
    await bucket.upload(filePath, {
      destination: destPath,
      metadata: {
        contentType: 'application/x-apple-diskimage',
        cacheControl: 'public, max-age=86400'
      }
    });
    
    console.log('✅ Upload successful!');
    
    // Get the public download URL
    const file = bucket.file(destPath);
    const url = `https://storage.googleapis.com/aicloudprinting.appspot.com/${destPath}`;
    console.log(`\nPublic URL: ${url}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Upload failed:', error);
    process.exit(1);
  }
}

uploadDMG();
