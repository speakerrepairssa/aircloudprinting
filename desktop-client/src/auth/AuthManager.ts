import { FirebaseManager } from '../firebase/FirebaseManager';

export class AuthManager {
  private firebaseManager: FirebaseManager;

  constructor(firebaseManager?: FirebaseManager) {
    this.firebaseManager = firebaseManager || new FirebaseManager();
  }

  async login(email: string, password: string) {
    await this.firebaseManager.initialize();
    const user = await this.firebaseManager.authenticateUser(email, password);
    
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      emailVerified: user.emailVerified
    };
  }

  async logout() {
    await this.firebaseManager.signOutUser();
  }

  async restoreSession(authData: any) {
    // Check if Firebase auth state is already restored
    if (this.firebaseManager.isAuthenticated()) {
      console.log('🔄 Firebase auth already restored');
      return authData;
    }
    
    console.log('🔄 Attempting to restore Firebase session...');
    // For now, just return the data - Firebase should maintain auth state automatically
    // In a full implementation, you'd validate tokens here
    return authData;
  }

  getFirebaseManager() {
    return this.firebaseManager;
  }
}