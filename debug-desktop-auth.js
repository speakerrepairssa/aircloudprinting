// Debug script to test Firebase connection and printer registration
const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, collection, doc, setDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyDSJYeCedmHVdHbwE61OoBEV88vyvQcSmM",
  authDomain: "aicloudprinting.firebaseapp.com",
  projectId: "aicloudprinting",
  storageBucket: "aicloudprinting.firebasestorage.app",
  messagingSenderId: "417152466225",
  appId: "1:417152466225:web:6e92f95eb62128d9fa8410",
  measurementId: "G-THT4DZMM18"
};

async function testPrinterRegistration() {
  console.log('🔥 Testing Firebase printer registration...');
  
  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  
  try {
    // Authenticate with the same user
    console.log('🔐 Authenticating...');
    const userCredential = await signInWithEmailAndPassword(auth, 'info@speakerrepairs.co.za', 'speakerrepairs123');
    const user = userCredential.user;
    console.log('✅ Authenticated as:', user.email, 'UID:', user.uid);
    
    // Test printer registration
    console.log('🖨️ Testing printer registration...');
    
    const testPrinter = {
      id: `${user.uid}_test_printer`,
      name: 'Test_Printer',
      status: 'online',
      isDefault: false,
      description: 'Test printer for debugging',
      type: 'local',
      clientType: 'desktop',
      platform: 'darwin',
      userId: user.uid,
      lastSeen: new Date().toISOString(),
      isOnline: true,
      capabilities: {
        color: true,
        duplex: false,
        paperSizes: ['A4', 'Letter', 'Legal']
      }
    };
    
    // Try to write to Firestore
    const printersRef = collection(db, 'printers');
    const printerDoc = doc(printersRef, testPrinter.id);
    
    console.log('� Writing printer to Firestore...');
    console.log('Document ID:', testPrinter.id);
    console.log('Printer data:', testPrinter);
    
    await setDoc(printerDoc, testPrinter, { merge: true });
    
    console.log('✅ Printer registered successfully!');
    console.log('🔍 Check Firebase Console for the printers collection');
    
  } catch (error) {
    console.error('❌ Error:', error);
    
    if (error.code === 'permission-denied') {
      console.log('🚫 Permission denied - check Firestore security rules');
    } else if (error.code === 'auth/wrong-password') {
      console.log('🔑 Wrong password');
    } else if (error.code === 'auth/user-not-found') {
      console.log('👤 User not found');
    }
  }
}

testPrinterRegistration();