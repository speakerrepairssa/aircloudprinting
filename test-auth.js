// Simple test script to check Firebase authentication
const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');

async function testAuth() {
  console.log('🔍 Testing Firebase Authentication...');
  
  const firebaseConfig = {
    apiKey: "AIzaSyDSJYeCedmHVdHbwE61OoBEV88vyvQcSmM",
    authDomain: "aicloudprinting.firebaseapp.com",
    projectId: "aicloudprinting",
    storageBucket: "aicloudprinting.firebasestorage.app",
    messagingSenderId: "417152466225",
    appId: "1:417152466225:web:6e92f95eb62128d9fa8410",
    measurementId: "G-THT4DZMM18"
  };

  try {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    
    console.log('✅ Firebase initialized');
    
    // Test with the email from the screenshot
    const email = 'info@speakerrepairs.co.za';
    const password = 'yourpasswordhere'; // Replace with actual password
    
    console.log(`🔐 Attempting login with: ${email}`);
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('✅ Login successful!');
    console.log('User:', {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      emailVerified: userCredential.user.emailVerified
    });
    
  } catch (error) {
    console.error('❌ Authentication test failed:', error.code, error.message);
    
    if (error.code === 'auth/user-not-found') {
      console.log('💡 This email is not registered in Firebase Auth');
    } else if (error.code === 'auth/wrong-password') {
      console.log('💡 Incorrect password');
    } else if (error.code === 'auth/invalid-email') {
      console.log('💡 Invalid email format');
    } else if (error.code === 'auth/network-request-failed') {
      console.log('💡 Network connection issue');
    }
  }
}

testAuth();