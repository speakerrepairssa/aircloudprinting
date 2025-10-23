// Re-export shared types and add client-specific types
export * from '../../shared/src/types';

// Client-specific types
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
  status: 'online' | 'offline';
  printers: string[];
}