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
    connectionId: string;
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
    progress: number;
}
export type PrintJobStatus = 'pending' | 'queued' | 'printing' | 'completed' | 'failed' | 'cancelled';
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
    pageRange?: string;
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
    printers: string[];
}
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
export declare const COLLECTIONS: {
    readonly USERS: "users";
    readonly PRINTERS: "printers";
    readonly PRINT_JOBS: "printJobs";
    readonly CONNECTIONS: "connections";
    readonly EVENTS: "events";
};
export declare const PAPER_SIZES: readonly ["A4", "A3", "A5", "Letter", "Legal", "Tabloid", "Executive"];
export declare const MAX_FILE_SIZE: number;
export declare const SUPPORTED_FILE_TYPES: readonly [".pdf", ".jpg", ".jpeg", ".png"];
export declare const PLAN_LIMITS: {
    readonly free: {
        readonly connections: 1;
        readonly monthlyPrints: 100;
        readonly fileSize: number;
    };
    readonly essential: {
        readonly connections: 3;
        readonly monthlyPrints: 5000;
        readonly fileSize: number;
    };
    readonly professional: {
        readonly connections: -1;
        readonly monthlyPrints: -1;
        readonly fileSize: number;
    };
};
