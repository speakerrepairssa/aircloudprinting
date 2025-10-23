const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = {
  // You would need to add your service account key here
  // For now, we'll use the default credentials
};

try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    storageBucket: 'aicloudprinting.appspot.com'
  });
} catch (error) {
  console.log('Using existing Firebase app');
}

const bucket = admin.storage().bucket();

async function uploadFile() {
  const filePath = path.join(__dirname, '../desktop-client/releases/WebCloudPrint-Client-1.0.0.dmg');
  const destination = 'downloads/WebCloudPrint-Client-1.0.0.dmg';
  
  console.log('🚀 Uploading DMG file to Firebase Storage...');
  
  try {
    const [file] = await bucket.upload(filePath, {
      destination: destination,
      metadata: {
        contentType: 'application/x-apple-diskimage',
        cacheControl: 'public, max-age=31536000', // Cache for 1 year
      },
      public: true, // Make the file publicly accessible
    });
    
    // Get the public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${destination}`;
    
    console.log('✅ File uploaded successfully!');
    console.log('📥 Public URL:', publicUrl);
    
    return publicUrl;
  } catch (error) {
    console.error('❌ Error uploading file:', error);
    throw error;
  }
}

// Run the upload
uploadFile()
  .then((url) => {
    console.log('🎉 Upload complete! URL:', url);
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Upload failed:', error);
    process.exit(1);
  });