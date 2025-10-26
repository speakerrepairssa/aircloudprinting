// Debug script to test desktop client authentication
const { FirebaseManager } = require('./desktop-client/dist/firebase/FirebaseManager');

async function testDesktopAuth() {
  console.log('🧪 Testing desktop client Firebase authentication...');
  
  const firebaseManager = new FirebaseManager();
  
  try {
    // Initialize Firebase
    console.log('1. Initializing Firebase...');
    await firebaseManager.initialize();
    console.log('✅ Firebase initialized successfully');
    
    // Test authentication with your credentials
    console.log('2. Testing authentication...');
    console.log('ℹ️  Please enter your credentials to test:');
    
    // You'll need to replace these with your actual credentials
    const email = 'your-email@example.com'; // Replace with your email
    const password = 'your-password'; // Replace with your password
    
    console.log(`📧 Email: ${email}`);
    console.log('🔒 Password: [hidden]');
    
    // Uncomment and replace with real credentials to test:
    // const user = await firebaseManager.authenticateUser(email, password);
    // console.log('✅ Authentication successful:', user.uid);
    
    console.log('⚠️  Replace email/password in script and uncomment to test');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testDesktopAuth();