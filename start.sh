#!/bin/bash

echo "🔥 WebCloudPrint - Quick Start Script"
echo "====================================="
echo ""

echo "📋 Pre-requisites checklist:"
echo "□ Firebase Authentication enabled (Email/Password)"
echo "□ Firestore Database enabled (test mode)"  
echo "□ Firebase Storage enabled (test mode)"
echo ""

echo "🚀 Starting WebCloudPrint..."
echo ""

# Start web client
echo "1. Starting Web Client (React App)..."
cd web-client
npm start &
WEB_PID=$!

echo "   ✅ Web client starting on http://localhost:3000"
echo ""

echo "2. Setup complete! You can now:"
echo "   • Open http://localhost:3000 in your browser"
echo "   • Create an account or sign in"
echo "   • Upload a PDF file to test"
echo ""

echo "📱 For printer client (later):"
echo "   cd printer-client"
echo "   npm install"
echo "   npm run build"
echo "   npm run dev"
echo ""

echo "🔧 To stop the server, press Ctrl+C"
echo ""

# Wait for user interruption
wait $WEB_PID