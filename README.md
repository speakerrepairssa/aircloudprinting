# 🖨️ WebCloudPrint

A cloud-based printing service that works like PrintNode, built with Firebase, React, and Electron. Connect your local printers to the cloud and print from anywhere!

## ✨ Features

- **Cloud Printing**: Upload documents from anywhere and print to your local printers
- **Real-time Printer Status**: Monitor printer status (online/offline/busy) in real-time
- **Desktop Client**: Background service that detects and manages local printers
- **Web Dashboard**: Beautiful web interface to manage print jobs and printers
- **Firebase Backend**: Secure cloud infrastructure with authentication and Firestore
- **Cross-Platform**: Supports macOS, Windows, and Linux
- **System Tray Integration**: Desktop client runs in the background
- **Auto-Launch**: Desktop client automatically starts on system boot

## 🏗️ Project Structure

```
webcloudprint/
├── web-client/              # React web application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── contexts/        # Auth context
│   │   ├── config/          # Configuration files
│   │   ├── firebase.ts      # Firebase initialization
│   │   └── types/           # TypeScript types
│   └── package.json
├── desktop-client/          # Electron desktop application
│   ├── src/
│   │   ├── main.ts          # Electron main process
│   │   ├── preload.ts       # Preload script for IPC
│   │   ├── renderer.html    # Login UI
│   │   ├── auth/            # Authentication manager
│   │   ├── firebase/        # Firebase manager
│   │   └── printer/         # Printer detection
│   └── package.json
├── firebase.json            # Firebase configuration
├── firestore.rules          # Firestore security rules
├── storage.rules            # Cloud Storage security rules
└── README.md
```

## �� Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project
- For desktop client: macOS 10.15+, Windows 10+, or Ubuntu 18.04+

### Setup

1. Clone the repository
```bash
git clone https://github.com/yourusername/webcloudprint.git
cd webcloudprint
```

2. Set up Firebase
   - Create a Firebase project
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Set up Cloud Storage
   - Update Firebase config in both clients

3. Web Client Setup
```bash
cd web-client
npm install
npm start
```

4. Desktop Client Setup
```bash
cd ../desktop-client
npm install
npm start
```

5. Deploy Web App
```bash
firebase deploy --only hosting
```

## 📱 Web Application

Pages available:
- **Dashboard**: Overview of printer status and recent print jobs
- **Printers**: View all connected printers and their status
- **Print Jobs**: Upload and manage print jobs
- **Download**: Download desktop client installers
- **Settings**: Configure preferences

## 🖥️ Desktop Client

### Installation
1. Download the DMG installer from the web app's Download page
2. Open the DMG file
3. Drag WebCloudPrint to Applications folder
4. Launch from Applications

### Features
- Automatic printer detection
- Background operation with system tray icon
- Real-time printer status monitoring
- Print job processing
- Auto-launch on system startup

## 🔐 Security

- Firebase Authentication for user management
- Firestore security rules for data access control
- Cloud Storage rules for secure file handling
- All sensitive data encrypted in transit

## 🛠️ Technologies

### Web Client
- React 18 + TypeScript
- Material-UI
- Firebase SDK
- React Router

### Desktop Client
- Electron 27 + TypeScript
- Node.js printer APIs
- Firebase SDK
- Electron Store

### Backend
- Firebase Authentication
- Firestore Database
- Cloud Storage
- Firebase Hosting

## 📦 Building for Production

### Web Client
```bash
cd web-client
npm run build
cd ..
firebase deploy --only hosting
```

### Desktop Client - macOS
```bash
cd desktop-client
npm run build
npx electron-builder --mac --publish=never
```

### Desktop Client - Windows
```bash
cd desktop-client
npm run build
npx electron-builder --win --publish=never
```

## 📄 License

MIT License - feel free to use this project for personal or commercial use

## 🎉 Credits

Built with ❤️ using Firebase, React, and Electron

---

**Project Status**: Active Development (Beta)
**Last Updated**: October 23, 2025
