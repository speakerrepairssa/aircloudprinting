#!/bin/bash

echo "🔍 Testing WebCloudPrint Printer Sync"
echo "====================================="

# Check if desktop app is running
echo "📱 Checking if desktop client is running..."
if pgrep -f "WebCloudPrint Client" > /dev/null; then
    echo "✅ Desktop client is running"
    
    # Show running processes
    echo ""
    echo "🔄 Active WebCloudPrint processes:"
    ps aux | grep -i "webcloudprint" | grep -v grep | while read line; do
        echo "  • $(echo $line | awk '{print $11}' | cut -d'/' -f1)"
    done
else
    echo "❌ Desktop client is not running"
    echo "Please launch the desktop client first:"
    echo "  cd desktop-client/releases/mac && open 'WebCloudPrint Client.app'"
fi

echo ""
echo "🌐 Web app: https://aicloudprinting.web.app"
echo "📊 To test:"
echo "  1. Launch desktop client if not running"
echo "  2. Sign in with your account"
echo "  3. Check web app → Printers page"
echo "  4. Your local printers should appear"

echo ""
echo "🖨️ Local printers detected:"
lpstat -p 2>/dev/null | head -5 || echo "  No printers found or lpstat not available"

echo ""
echo "🔧 Debug: Check browser console for Firebase messages"
echo "🐞 Desktop logs: Check Electron app console"