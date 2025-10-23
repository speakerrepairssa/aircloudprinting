# WebCloudPrint - Download Instructions

## 🖨️ Desktop Client Downloads

The WebCloudPrint desktop client connects your local printers to the cloud printing service.

### 📱 Available Platforms

#### 🍎 macOS
- **Status**: ✅ Built and ready
- **File**: `WebCloudPrint-Client-1.0.0.dmg` (147MB)
- **Location**: `desktop-client/releases/`
- **Installation**: Double-click the DMG file and drag to Applications

#### 🪟 Windows  
- **Status**: 🔨 Build available on request
- **File**: Will be `WebCloudPrint-Client-1.0.0.exe`
- **Installation**: Run the installer as administrator

#### 🐧 Linux
- **Status**: 🔨 Build available on request  
- **File**: Will be `WebCloudPrint-Client-1.0.0.AppImage`
- **Installation**: Make executable and run

### 🛠️ Building from Source

If you prefer to build the desktop client yourself:

```bash
# Clone the repository
git clone [your-repo-url]
cd webcloudprint/desktop-client

# Install dependencies
npm install

# Build for your platform
npm run build-mac     # macOS
npm run build-win     # Windows  
npm run build-linux   # Linux

# Or use the packaging script
./package-app.sh
```

### 🚀 Features

- **Firebase Integration**: Seamless connection to your cloud printing account
- **System Tray**: Runs quietly in the background
- **Auto-Launch**: Starts automatically when you log in
- **Printer Detection**: Automatically finds local printers
- **Secure**: All communications encrypted
- **Cross-Platform**: Works on Mac, Windows, and Linux

### 📞 Support

Need the installer files? Contact support or build from source using the instructions above.

### 🔗 Quick Start

1. Download and install the desktop client for your platform
2. Launch the application
3. Sign in with your WebCloudPrint account  
4. Your local printers will appear in the web dashboard
5. Upload PDFs from anywhere and print to your local printers!

---

**🌐 Web App**: https://aicloudprinting.web.app  
**💻 Desktop Client**: Built with Electron + Firebase  
**🖨️ Printer Support**: All standard printers supported