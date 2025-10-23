#!/bin/bash

echo "🔍 Testing WebCloudPrint Desktop Client"
echo "======================================="

APP_PATH="/Users/azammacair/Desktop/webcloudprint/desktop-client/releases/mac/WebCloudPrint Client.app"

if [ ! -d "$APP_PATH" ]; then
    echo "❌ App not found at: $APP_PATH"
    echo "Please build the app first:"
    echo "  cd desktop-client && npx electron-builder --mac --publish=never"
    exit 1
fi

echo "✅ App found: $APP_PATH"

# Test if app can run
echo "🚀 Testing app launch..."
open -n "$APP_PATH"

echo "✅ App launched!"
echo ""
echo "The app should:"
echo "1. 🖥️  Show a window briefly"
echo "2. 🍎 Appear in system tray (menu bar)"
echo "3. 🔄 Run in background when window is closed"
echo "4. ⚡ Auto-start on login (if enabled)"
echo ""
echo "Check your menu bar for the WebCloudPrint icon!"

# Show process info
sleep 3
echo "📊 Current WebCloudPrint processes:"
ps aux | grep -i "webcloudprint" | grep -v grep | head -5