# WebCloudPrint Printer Client

The printer client is a Node.js daemon that runs on computers with printers, connecting them to the WebCloudPrint cloud service.

## Features

- **Cross-platform**: Works on Windows, macOS, and Linux
- **Real-time**: Instant print job processing via Firebase
- **CLI Interface**: Easy-to-use command line interface
- **Auto-discovery**: Automatically detects local printers
- **Secure**: Uses Firebase Authentication
- **Notifications**: Desktop notifications for print status

## Installation

### From npm (Coming Soon)
```bash
npm install -g @webcloudprint/printer-client
```

### From Source
```bash
cd printer-client
npm install
npm run build
npm link
```

## Quick Start

1. **Login to your account:**
   ```bash
   webcloudprint-client login
   ```

2. **Start the client:**
   ```bash
   webcloudprint-client start
   ```

3. **Check status:**
   ```bash
   webcloudprint-client status
   ```

## Commands

### `login`
Authenticate with your WebCloudPrint account:
```bash
webcloudprint-client login
```

### `start`
Start the printer client daemon:
```bash
webcloudprint-client start
```

Options:
- `-d, --daemon`: Run as background daemon

### `status`
Show current client status:
```bash
webcloudprint-client status
```

### `list-printers`
List all available local printers:
```bash
webcloudprint-client list-printers
```

### `config`
Configure client settings:
```bash
webcloudprint-client config
```

### `logout`
Logout from WebCloudPrint:
```bash
webcloudprint-client logout
```

## Configuration

The client stores configuration in `~/.webcloudprint/config.json`:

```json
{
  "autoStart": false,
  "heartbeatInterval": 30000,
  "notifications": true,
  "maxRetries": 3,
  "retryDelay": 5000
}
```

## Environment Variables

Create a `.env` file in the client directory:

```bash
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=your-app-id
```

## How It Works

1. **Authentication**: Client authenticates with Firebase using user credentials
2. **Registration**: Automatically detects and registers local printers
3. **Listening**: Maintains real-time connection to Firebase for print jobs
4. **Processing**: Downloads PDF files and sends them to appropriate printers
5. **Status Updates**: Reports job progress and completion back to the cloud

## Supported Printers

The client supports any printer that your operating system can access:

- **Windows**: All printers installed via Windows Print Spooler
- **macOS**: All printers configured in System Preferences
- **Linux**: All CUPS-configured printers

## Troubleshooting

### Client won't start
```bash
# Check if you're logged in
webcloudprint-client status

# Re-login if needed
webcloudprint-client logout
webcloudprint-client login
```

### No printers detected
```bash
# List local printers
webcloudprint-client list-printers

# Check printer configuration in your OS
```

### Print jobs not processing
- Ensure the printer is online and accessible
- Check firewall settings
- Verify Firebase connection

## Development

### Running from source:
```bash
npm run dev
```

### Building:
```bash
npm run build
```

### Testing:
```bash
npm test
```

## Security

- Credentials are stored locally in `~/.webcloudprint/credentials.json`
- All communication uses Firebase's secure protocols
- Print files are temporarily downloaded and immediately deleted after printing

## Support

For issues and questions:
- Check the [troubleshooting guide](#troubleshooting)
- Visit the [documentation](../README.md)
- Open an issue on GitHub