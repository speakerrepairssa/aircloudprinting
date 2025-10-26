const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, deleteDoc, doc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyDSJYeCedmHVdHbwE61OoBEV88vyvQcSmM",
  authDomain: "aicloudprinting.firebaseapp.com",
  projectId: "aicloudprinting",
  storageBucket: "aicloudprinting.appspot.com",
  messagingSenderId: "298259073319",
  appId: "1:298259073319:web:2a9c9c0c8f5f7f8f8f9f9f"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function clearPrinters() {
  console.log('🗑️ Clearing all printers...');
  try {
    const querySnapshot = await getDocs(collection(db, 'printers'));
    const deletePromises = [];
    
    querySnapshot.forEach((document) => {
      console.log(`Deleting printer: ${document.id}`);
      deletePromises.push(deleteDoc(doc(db, 'printers', document.id)));
    });
    
    await Promise.all(deletePromises);
    console.log('✅ All printers cleared successfully');
  } catch (error) {
    console.error('❌ Error clearing printers:', error);
  }
  process.exit(0);
}

clearPrinters();