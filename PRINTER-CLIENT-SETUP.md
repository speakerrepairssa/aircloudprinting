# 🖨️ WebCloudPrint - Mac Printer Client

## Quick Setup for Mac Users

### Option 1: Simple Setup (Recommended)

1. **Download and run the setup script:**
   ```bash
   curl -O https://aicloudprinting.web.app/setup-mac.sh
   chmod +x setup-mac.sh
   ./setup-mac.sh
   ```

### Option 2: Manual Setup

1. **Install Node.js** (if not already installed):
   - Download from https://nodejs.org/
   - Install the LTS version

2. **Clone or download this project:**
   ```bash
   git clone [your-repo-url]
   cd webcloudprint/printer-client
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Run the printer client:**
   ```bash
   # Login to your account
   npm run client login
   
   # Check printer status
   npm run client status
   
   # Start the client (listens for print jobs)
   npm run client start
   ```

## 📋 Available Commands

```bash
# Authentication
npm run client login          # Login with your WebCloudPrint account
npm run client logout         # Logout

# Printer Management  
npm run client status         # Show connected printers and status
npm run client list           # List all available printers
npm run client test           # Print test page

# Client Operations
npm run client start          # Start listening for print jobs
npm run client stop           # Stop the client
npm run client daemon         # Run as background service
```

## 🔧 What the Client Does

1. **Connects to Firebase** - Links to your WebCloudPrint account
2. **Discovers Printers** - Finds all printers connected to your Mac
3. **Listens for Jobs** - Monitors for new print jobs from the web app
4. **Prints Documents** - Automatically prints PDFs sent from the web interface
5. **Reports Status** - Updates printer status and job completion

## 🌐 Web Interface

- **Local Development**: http://localhost:58559
- **Live App**: https://aicloudprinting.web.app

Upload PDFs through the web interface, and they'll automatically print on your Mac!

## 🔍 Troubleshooting

- Make sure your Mac has printers installed and configured
- Check that Node.js version is 16 or higher: `node --version`  
- Ensure your Firebase project has Authentication, Firestore, and Storage enabled
- Check printer permissions in System Preferences > Printers & Scanners

## 💡 Tips

- The client runs in the background and automatically handles print jobs
- You can run multiple clients on different computers with the same account
- Each printer shows up in your web dashboard once the client connects
- Print jobs are queued and processed in order