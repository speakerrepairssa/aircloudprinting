#!/bin/bash

# WebCloudPrint - Mac Printer Client Setup
# This script sets up your Mac as a printer client for WebCloudPrint

echo "🖨️  WebCloudPrint - Mac Printer Client Setup"
echo "=============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Navigate to printer client directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" &> /dev/null && pwd)"
cd "$SCRIPT_DIR/printer-client"

echo "📦 Installing dependencies..."
npm install > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully!"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "🎉 Setup complete! Your Mac is now ready to be a printer client."
echo ""
echo "📋 Next steps:"
echo "1. Login to your WebCloudPrint account:"
echo "   cd printer-client && npx ts-node src/index.ts login"
echo ""
echo "2. Start the printer client:"
echo "   cd printer-client && npx ts-node src/index.ts start"
echo ""
echo "3. Register your printers:"
echo "   cd printer-client && npx ts-node src/index.ts status"
echo ""
echo "💡 Your web app is running at: http://localhost:58559"
echo "💡 Or use the live version: https://aicloudprinting.web.app"