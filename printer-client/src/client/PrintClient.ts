import { initializeApp } from 'firebase/app';
import { getFirestore, doc, collection, query, where, onSnapshot, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { printer } from 'node-printer';
import chalk from 'chalk';
import notifier from 'node-notifier';
import * as os from 'os';
import { AuthManager } from '../auth/AuthManager';
import { PrinterManager } from '../printer/PrinterManager';
import { config } from '../config/config';
import { PrintJob, PrinterDevice, ClientConnection } from '../types';

export class PrintClient {
  private app: any;
  private db: any;
  private auth: any;
  private authManager: AuthManager;
  private printerManager: PrinterManager;
  private connection: ClientConnection | null = null;
  private isRunning = false;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private jobListener: (() => void) | null = null;

  constructor() {
    this.authManager = new AuthManager();
    this.printerManager = new PrinterManager();
    this.initializeFirebase();
  }

  private initializeFirebase() {
    // Initialize Firebase with the same config as web client
    const firebaseConfig = {
      apiKey: process.env.FIREBASE_API_KEY || config.firebase.apiKey,
      authDomain: process.env.FIREBASE_AUTH_DOMAIN || config.firebase.authDomain,
      projectId: process.env.FIREBASE_PROJECT_ID || config.firebase.projectId,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || config.firebase.storageBucket,
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || config.firebase.messagingSenderId,
      appId: process.env.FIREBASE_APP_ID || config.firebase.appId
    };

    this.app = initializeApp(firebaseConfig);
    this.db = getFirestore(this.app);
    this.auth = getAuth(this.app);
  }

  async start(): Promise<void> {
    console.log(chalk.blue('🚀 Starting WebCloudPrint Client...'));

    try {
      // Authenticate with stored credentials
      const credentials = await this.authManager.getStoredCredentials();
      if (!credentials) {
        throw new Error('No stored credentials found. Please login first.');
      }

      await signInWithEmailAndPassword(this.auth, credentials.email, credentials.password);
      console.log(chalk.green('✅ Authenticated successfully'));

      // Create connection record
      await this.createConnection();

      // Register local printers
      await this.registerPrinters();

      // Start listening for print jobs
      this.startJobListener();

      // Start heartbeat
      this.startHeartbeat();

      this.isRunning = true;
      console.log(chalk.green('✅ Client is now running and listening for print jobs'));

      if (config.notifications) {
        notifier.notify({
          title: 'WebCloudPrint',
          message: 'Client started successfully',
          icon: undefined
        });
      }

    } catch (error: any) {
      console.error(chalk.red('❌ Failed to start client:', error.message));
      throw error;
    }
  }

  async stop(): Promise<void> {
    console.log(chalk.yellow('🛑 Stopping WebCloudPrint Client...'));

    this.isRunning = false;

    // Stop heartbeat
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    // Stop job listener
    if (this.jobListener) {
      this.jobListener();
      this.jobListener = null;
    }

    // Update connection status
    if (this.connection) {
      try {
        await updateDoc(doc(this.db, 'connections', this.connection.id), {
          status: 'offline',
          disconnectedAt: serverTimestamp()
        });
      } catch (error) {
        console.error('Failed to update connection status:', error);
      }
    }

    console.log(chalk.green('✅ Client stopped'));
  }

  private async createConnection(): Promise<void> {
    const connectionData: Omit<ClientConnection, 'id'> = {
      userId: this.auth.currentUser.uid,
      deviceInfo: {
        platform: os.platform(),
        hostname: os.hostname(),
        version: '1.0.0'
      },
      connectedAt: new Date(),
      lastHeartbeat: new Date(),
      status: 'online',
      printers: []
    };

    const docRef = await addDoc(collection(this.db, 'connections'), connectionData);
    this.connection = { id: docRef.id, ...connectionData };

    console.log(chalk.green(`✅ Connection established: ${this.connection.id}`));
  }

  private async registerPrinters(): Promise<void> {
    console.log(chalk.blue('🖨️  Registering local printers...'));

    const localPrinters = await this.printerManager.getLocalPrinters();
    const registeredPrinters: string[] = [];

    for (const localPrinter of localPrinters) {
      try {
        const printerData: Omit<PrinterDevice, 'id'> = {
          name: localPrinter.name,
          description: localPrinter.description || `${localPrinter.name} on ${os.hostname()}`,
          userId: this.auth.currentUser.uid,
          status: localPrinter.status === 'idle' ? 'online' : 'offline',
          capabilities: await this.printerManager.getPrinterCapabilities(localPrinter.name),
          lastSeen: new Date(),
          connectionId: this.connection!.id,
          location: os.hostname()
        };

        const docRef = await addDoc(collection(this.db, 'printers'), printerData);
        registeredPrinters.push(docRef.id);

        console.log(chalk.green(`  ✅ Registered: ${localPrinter.name}`));
      } catch (error: any) {
        console.error(chalk.red(`  ❌ Failed to register ${localPrinter.name}:`, error.message));
      }
    }

    // Update connection with printer list
    if (this.connection) {
      await updateDoc(doc(this.db, 'connections', this.connection.id), {
        printers: registeredPrinters
      });
      this.connection.printers = registeredPrinters;
    }

    console.log(chalk.green(`✅ Registered ${registeredPrinters.length} printers`));
  }

  private startJobListener(): void {
    console.log(chalk.blue('👂 Starting job listener...'));

    const jobsQuery = query(
      collection(this.db, 'printJobs'),
      where('printerId', 'in', this.connection?.printers || []),
      where('status', '==', 'pending')
    );

    this.jobListener = onSnapshot(jobsQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const job = { id: change.doc.id, ...change.doc.data() } as PrintJob;
          this.handlePrintJob(job);
        }
      });
    });

    console.log(chalk.green('✅ Job listener started'));
  }

  private async handlePrintJob(job: PrintJob): Promise<void> {
    console.log(chalk.blue(`📄 Processing print job: ${job.fileName}`));

    try {
      // Update job status to 'printing'
      await updateDoc(doc(this.db, 'printJobs', job.id), {
        status: 'printing',
        startedAt: serverTimestamp(),
        progress: 0
      });

      // Notify user
      if (config.notifications) {
        notifier.notify({
          title: 'WebCloudPrint',
          message: `Printing: ${job.fileName}`,
          icon: undefined
        });
      }

      // Process the print job
      await this.printerManager.printJob(job, (progress) => {
        // Update progress
        updateDoc(doc(this.db, 'printJobs', job.id), {
          progress
        });
      });

      // Update job status to 'completed'
      await updateDoc(doc(this.db, 'printJobs', job.id), {
        status: 'completed',
        completedAt: serverTimestamp(),
        progress: 100
      });

      console.log(chalk.green(`✅ Print job completed: ${job.fileName}`));

      if (config.notifications) {
        notifier.notify({
          title: 'WebCloudPrint',
          message: `Completed: ${job.fileName}`,
          icon: undefined
        });
      }

    } catch (error: any) {
      console.error(chalk.red(`❌ Print job failed: ${job.fileName}`, error.message));

      // Update job status to 'failed'
      await updateDoc(doc(this.db, 'printJobs', job.id), {
        status: 'failed',
        errorMessage: error.message,
        completedAt: serverTimestamp()
      });

      if (config.notifications) {
        notifier.notify({
          title: 'WebCloudPrint',
          message: `Failed: ${job.fileName}`,
          icon: undefined
        });
      }
    }
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(async () => {
      if (this.connection) {
        try {
          await updateDoc(doc(this.db, 'connections', this.connection.id), {
            lastHeartbeat: serverTimestamp()
          });
        } catch (error) {
          console.error('Heartbeat failed:', error);
        }
      }
    }, config.heartbeatInterval);
  }

  async getStatus(): Promise<any> {
    const localPrinters = await this.printerManager.getLocalPrinters();
    
    return {
      connected: this.isRunning,
      printers: localPrinters,
      activeJobs: 0, // TODO: Implement active job tracking
      uptime: this.isRunning ? '00:00:00' : 'Not running' // TODO: Implement uptime tracking
    };
  }

  async listLocalPrinters(): Promise<any[]> {
    return await this.printerManager.getLocalPrinters();
  }
}