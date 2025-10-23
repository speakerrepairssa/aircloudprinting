#!/bin/bash

echo "🚀 WebCloudPrint - Quick Start"
echo "=============================="

# Check if Firebase services are enabled
echo "📋 Checking Firebase setup..."

cd /Users/azammacair/Desktop/webcloudprint

# Deploy Firebase rules if needed
echo "🔥 Deploying Firebase security rules..."
firebase deploy --only firestore:rules,storage:rules --force

# Build the web client for faster startup
echo "🏗️  Building web client (faster than dev server)..."
cd web-client
npm run build

# Start the production build
echo "✅ Starting optimized web client..."
echo "🌐 Opening http://localhost:3000"

npx serve -s build -l 3000