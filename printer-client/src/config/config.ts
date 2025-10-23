export const config = {
  firebase: {
    apiKey: "AIzaSyDSJYeCedmHVdHbwE61OoBEV88vyvQcSmM",
    authDomain: "aicloudprinting.firebaseapp.com",
    projectId: "aicloudprinting",
    storageBucket: "aicloudprinting.firebasestorage.app",
    messagingSenderId: "417152466225",
    appId: "1:417152466225:web:6e92f95eb62128d9fa8410"
  },
  heartbeatInterval: 30000, // 30 seconds
  autoStart: false,
  notifications: true,
  maxRetries: 3,
  retryDelay: 5000, // 5 seconds
  tempDir: '/tmp/webcloudprint',
  logLevel: 'info'
};