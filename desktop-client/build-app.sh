#!/bin/bash

# WebCloudPrint Desktop Client Builder
# Builds the desktop client for Mac and Windows

echo "🖨️ WebCloudPrint Desktop Client Builder"
echo "========================================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Must run this script from the desktop-client directory"
    exit 1
fi

# Build TypeScript
echo "📦 Building TypeScript..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ TypeScript build failed"
    exit 1
fi

echo "✅ TypeScript build successful"
echo ""

# Check platform and build accordingly
case "$(uname -s)" in
    Darwin*)
        echo "🍎 Building for macOS..."
        npm run pack:mac
        ;;
    MINGW*|CYGWIN*|MSYS*)
        echo "🪟 Building for Windows..."
        npm run pack:win
        ;;
    Linux*)
        echo "🐧 Building for Linux..."
        # For now, just build current platform
        npx electron-builder --linux
        ;;
    *)
        echo "❓ Unknown platform, building current platform..."
        npx electron-builder
        ;;
esac

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 Build completed successfully!"
    echo "📁 Check the 'releases' folder for the installers"
    echo ""
    echo "📋 Generated files:"
    ls -la releases/ 2>/dev/null || echo "   (Run from desktop-client directory to see files)"
else
    echo "❌ Build failed"
    exit 1
fi