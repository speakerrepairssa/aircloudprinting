# 🖨️ WebCloudPrint Desktop Client

## Overview
The WebCloudPrint Desktop Client is a cross-platform Electron application that connects your local printers to the WebCloudPrint cloud service. It runs in the background and automatically prints documents uploaded through the web interface.

## Features
- 🖨️ **Automatic Printer Discovery** - Finds all printers on your system
- 🔄 **Real-time Job Processing** - Instantly receives and prints documents
- 🎯 **System Tray Integration** - Runs quietly in background
- 🔐 **Secure Authentication** - Connects securely to Firebase
- 🚀 **Auto-start on Boot** - Starts automatically with your computer
- 📱 **Cross-platform** - Works on Mac, Windows, and Linux

## Installation

### For Mac Users
1. Download `WebCloudPrint-1.0.0.dmg`
2. Open the DMG file
3. Drag WebCloudPrint to Applications folder
4. Launch from Applications or Launchpad

### For Windows Users  
1. Download `WebCloudPrint-Setup-1.0.0.exe`
2. Run the installer
3. Follow installation wizard
4. Launch from Start Menu

### For Linux Users
1. Download `WebCloudPrint-1.0.0.AppImage`
2. Make executable: `chmod +x WebCloudPrint-1.0.0.AppImage`
3. Run: `./WebCloudPrint-1.0.0.AppImage`

## Setup Instructions

### 1. Initial Setup
- Launch the WebCloudPrint Desktop Client
- Sign in with your WebCloudPrint account credentials
- Grant printer permissions when prompted

### 2. Printer Configuration
- The app will automatically discover your printers
- Check the printer status in the app dashboard
- Test print to verify connectivity

### 3. Background Operation
- The app minimizes to system tray
- Upload PDFs via the web interface
- Documents print automatically on your connected printers

## Usage

### System Tray Menu
Right-click the tray icon for options:
- **Show WebCloudPrint** - Open main window
- **Print Status** - View printer information
- **Start on Login** - Auto-start toggle
- **Quit** - Exit application

### Main Window
- **Login/Logout** - Account management
- **Printer List** - View connected printers
- **Test Print** - Send test page to default printer
- **Refresh** - Update printer status

## Development

### Prerequisites
- Node.js 16 or higher
- npm or yarn

### Setup
```bash
cd desktop-client
npm install
npm run build
npm start
```

### Building Distributables
```bash
# Build for current platform
./build-app.sh

# Build for specific platforms
npm run pack:mac    # macOS DMG
npm run pack:win    # Windows EXE
npm run pack:all    # All platforms
```

## Troubleshooting

### Common Issues

**App won't start:**
- Check Node.js version: `node --version`
- Reinstall dependencies: `npm install`
- Check system permissions

**Printers not detected:**
- Verify printers are installed and working
- Check printer drivers are up to date
- Restart the desktop client

**Authentication fails:**
- Verify internet connection
- Check Firebase project settings
- Try logging out and back in

**Print jobs not processing:**
- Check printer queue for errors
- Verify PDF file is valid
- Restart desktop client

### System Requirements
- **macOS**: 10.15 (Catalina) or later
- **Windows**: Windows 10 or later
- **Linux**: Ubuntu 18.04 or equivalent

### Support
For help and support:
- Check the web app documentation
- Visit our support portal
- Email: support@webcloudprint.com

## Architecture
The desktop client consists of:
- **Main Process** - Electron main thread
- **Renderer Process** - UI interface
- **Firebase Manager** - Cloud connectivity
- **Printer Manager** - Local printer interface
- **Auth Manager** - User authentication

Built with:
- Electron 27+
- TypeScript
- Firebase SDK
- Node.js printing libraries