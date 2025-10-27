import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, onSnapshot, updateDoc, addDoc, setDoc } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export class FirebaseManager {
  private app: any;
  private auth: any;
  private db: any;
  private storage: any;
  private unsubscribes: (() => void)[] = [];

  async initialize() {
    const firebaseConfig = {
      apiKey: "AIzaSyDSJYeCedmHVdHbwE61OoBEV88vyvQcSmM",
      authDomain: "aicloudprinting.firebaseapp.com",
      projectId: "aicloudprinting",
      storageBucket: "aicloudprinting.firebasestorage.app",
      messagingSenderId: "417152466225",
      appId: "1:417152466225:web:6e92f95eb62128d9fa8410",
      measurementId: "G-THT4DZMM18"
    };

    this.app = initializeApp(firebaseConfig);
    this.auth = getAuth(this.app);
    this.db = getFirestore(this.app);
    this.storage = getStorage(this.app);

    console.log('🔥 Firebase initialized for desktop client');
  }

  async authenticateUser(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      return userCredential.user;
    } catch (error: any) {
      throw new Error(`Authentication failed: ${error.message}`);
    }
  }

  async signOutUser() {
    await signOut(this.auth);
  }

  isAuthenticated(): boolean {
    return !!this.auth?.currentUser;
  }

  getCurrentUser() {
    return this.auth?.currentUser;
  }

  async startListening(user: any) {
    if (!user || !user.uid) return;

    // Listen for new print jobs
    const printJobsRef = collection(this.db, 'printJobs');
    const unsubscribe = onSnapshot(printJobsRef, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const jobData = change.doc.data();
          if (jobData.status === 'pending' && jobData.userId === user.uid) {
            this.handleNewPrintJob(change.doc.id, jobData);
          }
        }
      });
    });

    this.unsubscribes.push(unsubscribe);
    console.log('👂 Started listening for print jobs');
  }

  stopListening() {
    this.unsubscribes.forEach(unsubscribe => unsubscribe());
    this.unsubscribes = [];
    console.log('🛑 Stopped listening for print jobs');
  }

  async registerPrinters(printers: any[]) {
    console.log('🔍 Auth state check:', {
      hasAuth: !!this.auth,
      currentUser: !!this.auth?.currentUser,
      userUID: this.auth?.currentUser?.uid || 'none'
    });
    
    if (!this.auth.currentUser) {
      console.log('❌ No authenticated user - skipping printer registration');
      return;
    }

    const userId = this.auth.currentUser.uid;
    const printersRef = collection(this.db, 'printers');
    
    console.log('🖨️ Registering', printers.length, 'printers for user:', userId);
    
    for (const printer of printers) {
      try {
        // Use a deterministic document ID based on user and printer name
        const printerDocId = `${userId}_${printer.name.replace(/[^a-zA-Z0-9]/g, '_')}`;
        const printerDoc = doc(printersRef, printerDocId);
        
        const printerData = {
          id: printerDocId,
          name: printer.name,
          status: printer.status,
          isDefault: printer.isDefault || false,
          description: printer.description || '',
          type: 'local',
          clientType: 'desktop',
          platform: process.platform,
          userId: userId,
          lastSeen: new Date().toISOString(),
          isOnline: true,
          capabilities: {
            color: true,
            duplex: printer.duplex || false,
            paperSizes: ['A4', 'Letter', 'Legal']
          }
        };
        
        // Use set with merge to update existing or create new
        await setDoc(printerDoc, printerData, { merge: true });
        
        console.log('✅ Registered printer:', printer.name, 'with ID:', printerDocId);
      } catch (error) {
        console.error('❌ Failed to register printer:', printer.name, error);
      }
    }
    
    console.log('🎉 Printer registration complete');
  }

  async updatePrinterStatus(printerName: string, status: string) {
    console.log('🔍 Update printer status auth check:', {
      hasAuth: !!this.auth,
      currentUser: !!this.auth?.currentUser,
      userUID: this.auth?.currentUser?.uid || 'none'
    });
    
    if (!this.auth.currentUser) {
      console.log('❌ No authenticated user - skipping printer status update for:', printerName);
      return;
    }

    const userId = this.auth.currentUser.uid;
    const printerDocId = `${userId}_${printerName.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const printersRef = collection(this.db, 'printers');
    const printerDoc = doc(printersRef, printerDocId);
    
    try {
      await setDoc(printerDoc, {
        status: status,
        lastSeen: new Date().toISOString(),
        isOnline: status === 'online'
      }, { merge: true });
      
      console.log(`✅ Updated ${printerName} status to ${status}`);
    } catch (error) {
      console.error(`❌ Failed to update ${printerName} status:`, error);
    }
  }

  private async handleNewPrintJob(jobId: string, jobData: any) {
    console.log('📄 New print job:', jobId, jobData);
    
    try {
      // Update job status to processing
      const jobRef = doc(this.db, 'printJobs', jobId);
      await updateDoc(jobRef, {
        status: 'processing',
        processedAt: new Date(),
        clientInfo: {
          platform: process.platform,
          version: process.versions.electron
        }
      });

      // Send to printer manager for actual printing
      const printResult = await this.sendToPrinter(jobData);
      
      // Update final status
      await updateDoc(jobRef, {
        status: printResult.success ? 'completed' : 'failed',
        completedAt: new Date(),
        error: printResult.error || null
      });

      // Show notification
      this.showNotification(
        printResult.success ? 'Print Successful' : 'Print Failed',
        printResult.success 
          ? `${jobData.fileName} printed successfully`
          : `Failed to print ${jobData.fileName}: ${printResult.error}`
      );

    } catch (error: any) {
      console.error('Error processing print job:', error);
      
      // Update job with error status
      const jobRef = doc(this.db, 'printJobs', jobId);
      await updateDoc(jobRef, {
        status: 'failed',
        error: error.message,
        completedAt: new Date()
      });
    }
  }

  private async sendToPrinter(jobData: any): Promise<{success: boolean, error?: string}> {
    // This would integrate with the actual printer manager
    // For now, simulate printing
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 2000);
    });
  }

  private showNotification(title: string, body: string) {
    // This would show a system notification
    console.log(`🔔 ${title}: ${body}`);
  }
}