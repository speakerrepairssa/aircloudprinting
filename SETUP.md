# 🚀 WebCloudPrint Setup Guide

This guide will help you get WebCloudPrint up and running from scratch.

## Prerequisites

- Node.js 18+ and npm
- Firebase project
- Git

## Step 1: Firebase Project Setup

1. **Create a Firebase Project:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Create a project"
   - Follow the setup wizard

2. **Enable Required Services:**
   ```
   • Authentication (Email/Password)
   • Firestore Database
   • Storage
   • Hosting (optional)
   • Functions (optional)
   ```

3. **Get Firebase Configuration:**
   - Go to Project Settings → General
   - Scroll to "Your apps" section
   - Click "Web app" and register your app
   - Copy the config object

## Step 2: Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd webcloudprint

# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

## Step 3: Configure Environment Variables

### Web Client
```bash
cd web-client
cp .env.example .env.local
```

Edit `.env.local` with your Firebase config:
```env
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
```

### Printer Client
```bash
cd ../printer-client
cp .env.example .env
```

Edit `.env` with the same Firebase config:
```env
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-sender-id
FIREBASE_APP_ID=your-app-id
```

## Step 4: Deploy Firebase Rules and Functions

```bash
# Install Firebase CLI if you haven't
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in the project
firebase init

# Select:
# - Functions
# - Firestore
# - Storage
# - Hosting (optional)

# Update firebase.json with your project ID
# Edit firebase.json and replace "your-project-id" with your actual project ID

# Deploy security rules
firebase deploy --only firestore:rules,storage:rules

# Deploy Cloud Functions (optional)
firebase deploy --only functions
```

## Step 5: Start Development

### Option A: Start Everything
```bash
# From project root
npm start
```

### Option B: Start Components Individually

**Web Client:**
```bash
cd web-client
npm start
```

**Printer Client:**
```bash
cd printer-client
npm run dev
```

**Firebase Emulators (optional):**
```bash
firebase emulators:start
```

## Step 6: First Time Usage

1. **Web Client (http://localhost:3000):**
   - Open in browser
   - Create an account or sign in
   - Upload a PDF file

2. **Printer Client:**
   ```bash
   # Login with the same credentials
   webcloudprint-client login
   
   # Start the client
   webcloudprint-client start
   ```

3. **Verify Connection:**
   - Check web dashboard for connected printers
   - Upload and print a test document

## Deployment to Production

### Web Client (Firebase Hosting)
```bash
cd web-client
npm run build
firebase deploy --only hosting
```

### Printer Client Distribution
```bash
cd printer-client
npm run build

# Create executables for different platforms
npm install -g pkg
pkg dist/index.js --out-path releases/
```

### Cloud Functions
```bash
firebase deploy --only functions
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Firebase Cloud                          │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │   Firestore     │ │    Storage      │ │   Functions     │   │
│  │   (Real-time)   │ │   (PDF Files)   │ │   (Triggers)    │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
           ↑                                            ↑
           │                                            │
  ┌─────────────────┐                          ┌─────────────────┐
  │   Web Client    │                          │ Printer Client  │
  │  (React App)    │                          │ (Node.js App)   │
  │                 │                          │                 │
  │ • Upload PDFs   │                          │ • Listen for    │
  │ • Manage jobs   │                          │   print jobs    │
  │ • View status   │                          │ • Print locally │
  └─────────────────┘                          └─────────────────┘
```

## Troubleshooting

### Common Issues

**1. Firebase Connection Errors:**
- Verify your Firebase config is correct
- Check if Firebase services are enabled
- Ensure firestore rules are deployed

**2. Printer Client Won't Start:**
- Run `webcloudprint-client login` first
- Check if Node.js version is 18+
- Verify printer drivers are installed

**3. File Upload Fails:**
- Check file size limits in storage rules
- Verify Firebase Storage is enabled
- Check browser console for errors

**4. Build Errors:**
- Delete `node_modules` and run `npm install` again
- Check TypeScript version compatibility
- Ensure all environment variables are set

### Getting Help

- Check the console logs for detailed error messages
- Verify all dependencies are installed correctly
- Ensure Firebase project has all required services enabled

## Next Steps

- Customize the UI theme and branding
- Add more printer capabilities detection
- Implement email notifications
- Add usage analytics
- Set up monitoring and alerts

---

🎉 **Congratulations!** You now have a fully functional cloud printing service like PrintNode!