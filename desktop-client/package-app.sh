#!/bin/bash

# WebCloudPrint Desktop Client Packaging Script
echo "📦 Packaging WebCloudPrint Desktop Client..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js from nodejs.org"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi

# Install dependencies
echo "📥 Installing dependencies..."
npm install

# Build for current platform
echo "🔨 Building application..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 Building for macOS..."
    npx electron-builder --mac --publish=never
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "🐧 Building for Linux..."
    npx electron-builder --linux --publish=never
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    echo "🪟 Building for Windows..."
    npx electron-builder --win --publish=never
else
    echo "❓ Unknown platform, building for current platform..."
    npx electron-builder --publish=never
fi

echo "✅ Build complete! Check the 'releases' folder for your installer."
echo "🚀 You can now distribute the installer to users."