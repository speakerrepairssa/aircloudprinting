# API Documentation

## Overview

WebCloudPrint provides both Firebase client SDKs and REST APIs for interacting with the cloud printing service.

## Authentication

All API requests require Firebase Authentication. Users must be authenticated to access their data.

### Web Client Authentication
```typescript
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase';

const signIn = async (email: string, password: string) => {
  await signInWithEmailAndPassword(auth, email, password);
};
```

### Printer Client Authentication
```typescript
// Using stored credentials
const credentials = await authManager.getStoredCredentials();
await signInWithEmailAndPassword(auth, credentials.email, credentials.password);
```

## Data Models

### User
```typescript
interface User {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: Date;
  plan: 'free' | 'essential' | 'professional';
  connectionLimit: number;
  monthlyPrintLimit: number;
}
```

### Printer Device
```typescript
interface PrinterDevice {
  id: string;
  name: string;
  description?: string;
  userId: string;
  status: 'online' | 'offline' | 'busy' | 'error';
  capabilities: PrinterCapabilities;
  lastSeen: Date;
  connectionId: string;
  location?: string;
}
```

### Print Job
```typescript
interface PrintJob {
  id: string;
  userId: string;
  printerId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  status: PrintJobStatus;
  options: PrintOptions;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  errorMessage?: string;
  progress: number;
}
```

## Firestore Collections

### `/users/{userId}`
- **Read**: User can read their own document
- **Write**: User can update their own document

### `/printers/{printerId}`
- **Read**: User can read printers they own
- **Write**: User can update printers they own
- **Create**: User can create printers for themselves

### `/printJobs/{jobId}`
- **Read**: User can read their own print jobs
- **Write**: User can update their own print jobs
- **Create**: User can create print jobs for their printers

### `/connections/{connectionId}`
- **Read**: User can read their own connections
- **Write**: User can update their own connections
- **Create**: User can create connections for themselves

## Real-time Listeners

### Listen for Print Jobs (Printer Client)
```typescript
import { query, where, onSnapshot, collection } from 'firebase/firestore';

const jobsQuery = query(
  collection(db, 'printJobs'),
  where('printerId', 'in', printerIds),
  where('status', '==', 'pending')
);

const unsubscribe = onSnapshot(jobsQuery, (snapshot) => {
  snapshot.docChanges().forEach((change) => {
    if (change.type === 'added') {
      const job = { id: change.doc.id, ...change.doc.data() };
      handlePrintJob(job);
    }
  });
});
```

### Listen for Printer Status (Web Client)
```typescript
const printersQuery = query(
  collection(db, 'printers'),
  where('userId', '==', currentUser.uid)
);

const unsubscribe = onSnapshot(printersQuery, (snapshot) => {
  const printers = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
  setPrinters(printers);
});
```

## Cloud Functions

### User Statistics
```typescript
// Callable function to get user statistics
const getUserStats = httpsCallable(functions, 'getUserStats');
const result = await getUserStats();
```

### Triggered Functions
- `createUserProfile`: Creates user profile on account creation
- `deleteUserData`: Cleans up user data on account deletion
- `onPrintJobCreated`: Processes new print jobs
- `onPrintJobUpdated`: Handles print job status changes
- `cleanupOldEvents`: Removes old event logs
- `resetMonthlyUsage`: Resets monthly usage counters

## Storage Structure

### File Upload
```
/users/{userId}/{fileName}
/print-jobs/{userId}/{jobId}/{fileName}
/temp/{userId}/{fileName}
```

### Upload Example
```typescript
import { uploadBytes, ref } from 'firebase/storage';
import { storage } from './firebase';

const uploadFile = async (file: File, userId: string) => {
  const fileRef = ref(storage, `users/${userId}/${file.name}`);
  const snapshot = await uploadBytes(fileRef, file);
  return snapshot.ref.fullPath;
};
```

## Security Rules

### Firestore Rules
- Users can only access their own data
- Print jobs are tied to user ownership
- Printers must be owned by the authenticated user
- Plan limits are enforced for connections and usage

### Storage Rules
- Users can only upload to their own folders
- File size limits based on user plan
- Only PDF and image files allowed
- Automatic cleanup of temporary files

## Rate Limits

### Free Plan
- 1 concurrent connection
- 100 print jobs per month
- 10MB max file size

### Essential Plan
- 3 concurrent connections
- 5,000 print jobs per month
- 50MB max file size

### Professional Plan
- Unlimited connections
- Unlimited print jobs
- 100MB max file size

## Error Handling

### Common Error Codes
- `permission-denied`: User lacks permission for operation
- `not-found`: Document or file doesn't exist
- `resource-exhausted`: Plan limits exceeded
- `invalid-argument`: Invalid data provided
- `unauthenticated`: User not logged in

### Error Response Format
```typescript
interface ApiError {
  code: string;
  message: string;
  details?: any;
}
```

## SDKs and Libraries

### Web Client Dependencies
```json
{
  "firebase": "^10.5.0",
  "@mui/material": "^5.14.0",
  "react-router-dom": "^6.0.0",
  "react-dropzone": "^14.0.0"
}
```

### Printer Client Dependencies
```json
{
  "firebase": "^10.5.0",
  "firebase-admin": "^11.11.0",
  "commander": "^11.1.0",
  "inquirer": "^8.2.6"
}
```

## Examples

### Complete Print Job Flow

1. **Web Client - Create Print Job:**
```typescript
const createPrintJob = async (file: File, printerId: string) => {
  // Upload file
  const fileRef = ref(storage, `print-jobs/${user.uid}/${jobId}/${file.name}`);
  await uploadBytes(fileRef, file);
  
  // Create job document
  await addDoc(collection(db, 'printJobs'), {
    userId: user.uid,
    printerId,
    fileName: file.name,
    fileUrl: await getDownloadURL(fileRef),
    status: 'pending',
    createdAt: serverTimestamp()
  });
};
```

2. **Printer Client - Process Job:**
```typescript
const handlePrintJob = async (job: PrintJob) => {
  // Update status
  await updateDoc(doc(db, 'printJobs', job.id), {
    status: 'printing',
    startedAt: serverTimestamp()
  });
  
  // Download and print
  await printerManager.printJob(job);
  
  // Complete
  await updateDoc(doc(db, 'printJobs', job.id), {
    status: 'completed',
    completedAt: serverTimestamp()
  });
};
```

This API documentation provides a comprehensive reference for developers integrating with WebCloudPrint.