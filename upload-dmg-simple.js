#!/usr/bin/env node

// Simple DMG upload script using Firebase CLI
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔥 WebCloudPrint DMG Uploader');
console.log('============================');

const files = [
  {
    local: 'desktop-client/releases/WebCloudPrint Client-1.0.0.dmg',
    remote: 'downloads/WebCloudPrint-Client-1.0.0-intel.dmg',
    name: 'Intel x64'
  },
  {
    local: 'desktop-client/releases/WebCloudPrint Client-1.0.0-arm64.dmg',
    remote: 'downloads/WebCloudPrint-Client-1.0.0-arm64.dmg',
    name: 'Apple Silicon ARM64'
  }
];

async function uploadFiles() {
  for (const file of files) {
    console.log(`\n📦 Uploading ${file.name} version...`);
    console.log(`Local: ${file.local}`);
    console.log(`Remote: ${file.remote}`);
    
    // Check if local file exists
    if (!fs.existsSync(file.local)) {
      console.error(`❌ File not found: ${file.local}`);
      continue;
    }
    
    // Get file size
    const stats = fs.statSync(file.local);
    const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
    console.log(`Size: ${sizeMB} MB`);
    
    try {
      // Use Firebase CLI to upload (if storage bucket exists)
      console.log('📤 Uploading...');
      
      // For now, just copy to a local downloads folder
      const downloadsDir = './downloads';
      if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir, { recursive: true });
      }
      
      const localCopyPath = path.join(downloadsDir, path.basename(file.remote));
      fs.copyFileSync(file.local, localCopyPath);
      
      console.log(`✅ Copied to local downloads: ${localCopyPath}`);
      console.log(`📁 Manual upload needed to Firebase Storage`);
      
    } catch (error) {
      console.error(`❌ Upload failed: ${error.message}`);
    }
  }
  
  console.log('\n🎉 Upload process completed!');
  console.log('\n📝 Next steps:');
  console.log('1. Manually upload files from ./downloads/ to Firebase Storage');
  console.log('2. Or set up proper Firebase Storage bucket configuration');
  console.log('3. Update download URLs in the web app');
}

uploadFiles().catch(console.error);