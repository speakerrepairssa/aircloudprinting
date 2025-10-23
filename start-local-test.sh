#!/bin/bash

echo "🌐 Starting WebCloudPrint Local Test Server"
echo "==========================================="

# Copy DMG to public folder for testing
echo "📦 Copying DMG to public folder..."
mkdir -p /Users/azammacair/Desktop/webcloudprint/web-client/public/downloads
cp /Users/azammacair/Desktop/webcloudprint/desktop-client/releases/WebCloudPrint-Client-1.0.0.dmg /Users/azammacair/Desktop/webcloudprint/web-client/public/downloads/

echo "✅ DMG copied ($(du -h "/Users/azammacair/Desktop/webcloudprint/web-client/public/downloads/WebCloudPrint-Client-1.0.0.dmg" | cut -f1))"

# Start the web app with download capability
echo "🚀 Starting local web server..."
echo "📥 Web app: http://localhost:3000"
echo "📥 Download URL: http://localhost:3000/downloads/WebCloudPrint-Client-1.0.0.dmg"
echo ""
echo "Press Ctrl+C to stop"

cd /Users/azammacair/Desktop/webcloudprint/web-client && npm start