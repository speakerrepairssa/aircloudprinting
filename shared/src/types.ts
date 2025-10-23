// Shared types for the entire application

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: Date;
  plan: 'free' | 'essential' | 'professional';
  connectionLimit: number;
  monthlyPrintLimit: number;
}

export interface PrinterDevice {
  id: string;
  name: string;
  description?: string;
  userId: string;
  status: 'online' | 'offline' | 'busy' | 'error';
  capabilities: PrinterCapabilities;
  lastSeen: Date;
  connectionId: string; // Unique ID for the client connection
  location?: string;
}

export interface PrinterCapabilities {
  paperSizes: string[];
  colorSupport: boolean;
  duplexSupport: boolean;
  maxWidth: number;
  maxHeight: number;
  dpi: number[];
  mediaTypes: string[];
}

export interface PrintJob {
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
  progress: number; // 0-100
}

export type PrintJobStatus = 
  | 'pending'
  | 'queued'
  | 'printing'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface PrintOptions {
  copies: number;
  paperSize: string;
  orientation: 'portrait' | 'landscape';
  colorMode: 'color' | 'grayscale' | 'blackwhite';
  duplex: 'none' | 'short' | 'long';
  quality: 'draft' | 'normal' | 'high';
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  fitToPage: boolean;
  pageRange?: string; // e.g., "1-3,5,7-10"
}

export interface ClientConnection {
  id: string;
  userId: string;
  deviceInfo: {
    platform: string;
    hostname: string;
    version: string;
  };
  connectedAt: Date;
  lastHeartbeat: Date;
  printers: string[]; // Printer IDs managed by this client
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Events for real-time communication
export interface PrintJobEvent {
  type: 'job_created' | 'job_updated' | 'job_completed' | 'job_failed';
  jobId: string;
  userId: string;
  printerId: string;
  data: Partial<PrintJob>;
  timestamp: Date;
}

export interface PrinterEvent {
  type: 'printer_connected' | 'printer_disconnected' | 'printer_status_changed';
  printerId: string;
  userId: string;
  data: Partial<PrinterDevice>;
  timestamp: Date;
}

// Firebase collection names
export const COLLECTIONS = {
  USERS: 'users',
  PRINTERS: 'printers',
  PRINT_JOBS: 'printJobs',
  CONNECTIONS: 'connections',
  EVENTS: 'events'
} as const;

// Constants
export const PAPER_SIZES = [
  'A4',
  'A3',
  'A5',
  'Letter',
  'Legal',
  'Tabloid',
  'Executive'
] as const;

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const SUPPORTED_FILE_TYPES = ['.pdf', '.jpg', '.jpeg', '.png'] as const;

export const PLAN_LIMITS = {
  free: {
    connections: 1,
    monthlyPrints: 100,
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  essential: {
    connections: 3,
    monthlyPrints: 5000,
    fileSize: 50 * 1024 * 1024 // 50MB
  },
  professional: {
    connections: -1, // Unlimited
    monthlyPrints: -1, // Unlimited
    fileSize: 100 * 1024 * 1024 // 100MB
  }
} as const;