#!/bin/bash

# Desktop Client Build Script
echo "🖥️  WebCloudPrint Desktop Client Builder"
echo "========================================"

cd "$(dirname "$0")/desktop-client"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Build TypeScript
echo "🔨 Building TypeScript..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ TypeScript build failed"
    exit 1
fi

# Create platform-specific builds
echo "📱 Creating platform builds..."

# Build for current platform
npm run pack:mac &
npm run pack:win &

# Wait for builds to complete
wait

echo ""
echo "✅ Desktop client builds completed!"
echo ""
echo "📁 Built files are in: desktop-client/releases/"
echo ""
echo "Available downloads:"
echo "  🍎 macOS: WebCloudPrint-1.0.0.dmg"
echo "  🪟 Windows: WebCloudPrint Setup 1.0.0.exe"
echo ""
echo "💡 Upload these files to your web server to enable downloads"