#!/bin/bash

echo "🚀 WebCloudPrint Download Server"
echo "=================================="

# Check if DMG exists
DMG_FILE="/Users/azammacair/Desktop/webcloudprint/desktop-client/releases/WebCloudPrint-Client-1.0.0.dmg"

if [ ! -f "$DMG_FILE" ]; then
    echo "❌ DMG file not found at: $DMG_FILE"
    echo "Please build the desktop client first:"
    echo "  cd desktop-client && npx electron-builder --mac --publish=never"
    exit 1
fi

echo "✅ DMG file found ($(du -h "$DMG_FILE" | cut -f1))"

# Start file server
echo "🌐 Starting download server on port 9000..."
echo "📥 Download URL: http://localhost:9000/WebCloudPrint-Client-1.0.0.dmg"
echo "🖥️  Web app: https://aicloudprinting.web.app"
echo ""
echo "Press Ctrl+C to stop the server"

cd "$(dirname "$DMG_FILE")" && python3 -m http.server 9000