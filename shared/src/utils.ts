import { PrintJobStatus, PrinterDevice } from './types';

// Utility functions for the application

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDuration = (startTime: Date, endTime?: Date): string => {
  const end = endTime || new Date();
  const duration = end.getTime() - startTime.getTime();
  
  const seconds = Math.floor(duration / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};

export const getStatusColor = (status: PrintJobStatus): string => {
  switch (status) {
    case 'pending':
    case 'queued':
      return '#FFA500'; // Orange
    case 'printing':
      return '#2196F3'; // Blue
    case 'completed':
      return '#4CAF50'; // Green
    case 'failed':
      return '#F44336'; // Red
    case 'cancelled':
      return '#9E9E9E'; // Gray
    default:
      return '#9E9E9E';
  }
};

export const getPrinterStatusColor = (status: PrinterDevice['status']): string => {
  switch (status) {
    case 'online':
      return '#4CAF50'; // Green
    case 'busy':
      return '#FF9800'; // Orange
    case 'offline':
      return '#9E9E9E'; // Gray
    case 'error':
      return '#F44336'; // Red
    default:
      return '#9E9E9E';
  }
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateFileName = (fileName: string): boolean => {
  // Check for valid file name (no special characters, reasonable length)
  const fileNameRegex = /^[a-zA-Z0-9\s\-_\.()]+$/;
  return fileNameRegex.test(fileName) && fileName.length <= 255;
};

export const sanitizeFileName = (fileName: string): string => {
  // Remove or replace invalid characters
  return fileName
    .replace(/[^a-zA-Z0-9\s\-_\.()]/g, '_')
    .replace(/\s+/g, '_')
    .substring(0, 255);
};

export const isValidPaperSize = (size: string): boolean => {
  const validSizes = ['A4', 'A3', 'A5', 'Letter', 'Legal', 'Tabloid', 'Executive'];
  return validSizes.includes(size);
};

export const parsePageRange = (range: string): number[] => {
  // Parse page range string like "1-3,5,7-10" into array of page numbers
  const pages: number[] = [];
  const parts = range.split(',');
  
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.includes('-')) {
      const [start, end] = trimmed.split('-').map(n => parseInt(n.trim()));
      if (!isNaN(start) && !isNaN(end) && start <= end) {
        for (let i = start; i <= end; i++) {
          pages.push(i);
        }
      }
    } else {
      const pageNum = parseInt(trimmed);
      if (!isNaN(pageNum)) {
        pages.push(pageNum);
      }
    }
  }
  
  return [...new Set(pages)].sort((a, b) => a - b);
};

export const generateConnectionId = (): string => {
  return `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const generateJobId = (): string => {
  return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const generatePrinterId = (): string => {
  return `printer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Date formatting helpers
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

export const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
};