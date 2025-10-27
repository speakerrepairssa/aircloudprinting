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
    
    // Upload both Intel and ARM64 versions
    const files = [
      {
        filePath: path.join(__dirname, 'desktop-client/releases/WebCloudPrint Client-1.0.0.dmg'),
        destPath: 'downloads/WebCloudPrint-Client-1.0.0-intel.dmg',
        name: 'Intel x64'
      },
      {
        filePath: path.join(__dirname, 'desktop-client/releases/WebCloudPrint Client-1.0.0-arm64.dmg'),
        destPath: 'downloads/WebCloudPrint-Client-1.0.0-arm64.dmg', 
        name: 'Apple Silicon ARM64'
      }
    ];
    
    for (const file of files) {
      console.log(`\n📦 Uploading ${file.name} version...`);
      console.log(`File: ${file.filePath}`);
      console.log(`Destination: gs://aicloudprinting.appspot.com/${file.destPath}`);
      
      // Upload file
      await bucket.upload(file.filePath, {
        destination: file.destPath,
        metadata: {
          contentType: 'application/x-apple-diskimage',
          cacheControl: 'public, max-age=86400'
        }
      });
      
      console.log(`✅ ${file.name} upload successful!`);
      
      // Get the public download URL
      const uploadedFile = bucket.file(file.destPath);
      const url = `https://storage.googleapis.com/aicloudprinting.appspot.com/${file.destPath}`;
      console.log(`Public URL: ${url}`);
    }
    
    console.log('\n🎉 All DMG files uploaded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Upload failed:', error);
    process.exit(1);
  }
}

uploadDMG();
