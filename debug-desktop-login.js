// Debug script to test desktop client authentication
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

async function debugAuth() {
  console.log('🔍 Starting desktop client auth debug...');
  
  try {
    // Import FirebaseManager from the built files
    const { FirebaseManager } = require('./desktop-client/dist/firebase/FirebaseManager.js');
    const { AuthManager } = require('./desktop-client/dist/auth/AuthManager.js');
    
    const firebaseManager = new FirebaseManager();
    const authManager = new AuthManager();
    
    console.log('📱 Initializing Firebase...');
    await firebaseManager.initialize();
    console.log('✅ Firebase initialized successfully');
    
    // Test authentication with the credentials from the UI
    const testEmail = 'info@speakerrepairs.co.za';
    const testPassword = 'test123'; // You'll need to provide the actual password
    
    console.log(`🔐 Testing login with email: ${testEmail}`);
    
    try {
      const result = await authManager.login(testEmail, testPassword);
      console.log('✅ Login successful:', result);
    } catch (error) {
      console.error('❌ Login failed:', error.message);
      
      // Try to diagnose the issue
      if (error.message.includes('auth/user-not-found')) {
        console.log('💡 User not found in Firebase Auth');
      } else if (error.message.includes('auth/wrong-password')) {
        console.log('💡 Incorrect password');
      } else if (error.message.includes('auth/invalid-email')) {
        console.log('💡 Invalid email format');
      } else if (error.message.includes('network')) {
        console.log('💡 Network connection issue');
      }
    }
    
  } catch (error) {
    console.error('💥 Debug script error:', error);
  }
}

// Run the debug
debugAuth();