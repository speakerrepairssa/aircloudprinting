"use strict";
// Shared types for the entire application
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLAN_LIMITS = exports.SUPPORTED_FILE_TYPES = exports.MAX_FILE_SIZE = exports.PAPER_SIZES = exports.COLLECTIONS = void 0;
// Firebase collection names
exports.COLLECTIONS = {
    USERS: 'users',
    PRINTERS: 'printers',
    PRINT_JOBS: 'printJobs',
    CONNECTIONS: 'connections',
    EVENTS: 'events'
};
// Constants
exports.PAPER_SIZES = [
    'A4',
    'A3',
    'A5',
    'Letter',
    'Legal',
    'Tabloid',
    'Executive'
];
exports.MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
exports.SUPPORTED_FILE_TYPES = ['.pdf', '.jpg', '.jpeg', '.png'];
exports.PLAN_LIMITS = {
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
};
