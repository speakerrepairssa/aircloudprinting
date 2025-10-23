#!/bin/bash

echo "🚀 WebCloudPrint Local Testing Environment"
echo "=========================================="

# Check if DMG exists
DMG_FILE="/Users/azammacair/Desktop/webcloudprint/desktop-client/releases/WebCloudPrint-Client-1.0.0.dmg"

if [ ! -f "$DMG_FILE" ]; then
    echo "❌ DMG file not found!"
    echo "Building the desktop client first..."
    cd /Users/azammacair/Desktop/webcloudprint/desktop-client
    npm run build
    npx electron-builder --mac --publish=never
fi

echo "✅ DMG file ready: $(du -h "$DMG_FILE" | cut -f1)"

# Start download server in background
echo "🌐 Starting download server on port 9000..."
cd /Users/azammacair/Desktop/webcloudprint/desktop-client/releases
python3 -m http.server 9000 &
SERVER_PID=$!

# Start web client dev server
echo "🌐 Starting web client on port 3000..."
cd /Users/azammacair/Desktop/webcloudprint/web-client
npm start &
WEB_PID=$!

echo ""
echo "🎉 Local environment started!"
echo "📥 Download server: http://localhost:9000/WebCloudPrint-Client-1.0.0.dmg"
echo "🌐 Web app: http://localhost:3000"
echo ""
echo "💡 To test download:"
echo "1. Visit http://localhost:3000/download"
echo "2. Click 'Get Mac Installer (DMG Ready)'"
echo "3. DMG should download automatically"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for user interrupt
trap "kill $SERVER_PID $WEB_PID 2>/dev/null; exit" INT
wait