#!/bin/bash

# Local Production Server Script
# This serves the pre-built app locally using production Firebase services

echo "🔥 Starting Local Production Server..."
echo "=================================="

# Check if build exists
if [ ! -d "web-client/build" ]; then
    echo "📦 No build found, creating production version..."
    cd web-client && npm run build && cd ..
fi

echo "🚀 Starting local server on http://localhost:3000"
echo "   (Press Ctrl+C to stop)"
echo ""

# Serve the build directory
npx serve -s web-client/build -p 3000