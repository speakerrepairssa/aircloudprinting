const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = {
  "type": "service_account",
  "project_id": "aicloudprinting",
  "private_key_id": "your-private-key-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxx@aicloudprinting.iam.gserviceaccount.com",
  "client_id": "your-client-id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxx%40aicloudprinting.iam.gserviceaccount.com"
};

// For now, let's use the web SDK to check data
console.log('Use the browser console to check Firebase data');
console.log('Go to https://aicloudprinting.web.app');
console.log('Open browser console and run:');
console.log(`
// Check printers collection
import { getFirestore, collection, getDocs } from 'firebase/firestore';
const db = getFirestore();
const printersRef = collection(db, 'printers');
const snapshot = await getDocs(printersRef);
console.log('Printers in database:', snapshot.docs.map(doc => ({id: doc.id, ...doc.data()})));
`);