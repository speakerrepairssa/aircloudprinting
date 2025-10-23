#!/usr/bin/env python3
import os
import sys
from pathlib import Path

# Firebase project configuration
PROJECT_ID = "aicloudprinting"
STORAGE_BUCKET = "aicloudprinting.firebasestorage.app"
DMG_FILE_PATH = "/Users/azammacair/Desktop/webcloudprint/desktop-client/releases/WebCloudPrint-Client-1.0.0.dmg"
DESTINATION_PATH = "downloads/WebCloudPrint-Client-1.0.0.dmg"

def upload_to_firebase_storage():
    """Upload DMG file to Firebase Storage using gsutil"""
    
    print("🚀 Starting DMG upload to Firebase Storage...")
    print(f"File: {DMG_FILE_PATH}")
    print(f"Destination: gs://{STORAGE_BUCKET}/{DESTINATION_PATH}")
    
    # Check if file exists
    if not os.path.exists(DMG_FILE_PATH):
        print(f"❌ File not found: {DMG_FILE_PATH}")
        sys.exit(1)
    
    # Get file size
    file_size = os.path.getsize(DMG_FILE_PATH)
    size_mb = file_size / (1024 * 1024)
    print(f"File size: {size_mb:.1f} MB")
    
    # Try uploading with gsutil
    try:
        import subprocess
        
        # First, try to set the project
        result = subprocess.run([
            "gcloud", "config", "set", "project", PROJECT_ID
        ], capture_output=True, text=True)
        
        if result.returncode != 0:
            print(f"Warning: Could not set gcloud project: {result.stderr}")
        
        # Upload using gsutil
        print("\n📤 Uploading with gsutil...")
        result = subprocess.run([
            "gsutil", "-m", "cp",
            DMG_FILE_PATH,
            f"gs://{STORAGE_BUCKET}/{DESTINATION_PATH}"
        ], capture_output=True, text=True)
        
        if result.returncode == 0:
            print("✅ Upload successful!")
            url = f"https://storage.googleapis.com/{STORAGE_BUCKET}/{DESTINATION_PATH}"
            print(f"\n📥 Download URL: {url}")
            return True
        else:
            print(f"❌ Upload failed: {result.stderr}")
            if "credentials" in result.stderr.lower():
                print("\n💡 You need to authenticate with gcloud:")
                print("   Run: gcloud auth login")
                print("   Then try again")
            return False
            
    except Exception as e:
        print(f"❌ Error during upload: {e}")
        print("\n💡 Make sure you have:")
        print("   1. gcloud CLI installed")
        print("   2. gsutil installed (comes with gcloud)")
        print("   3. Authenticated with: gcloud auth login")
        return False

if __name__ == "__main__":
    success = upload_to_firebase_storage()
    sys.exit(0 if success else 1)
