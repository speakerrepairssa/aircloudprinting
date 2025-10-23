import { FirebaseManager } from '../firebase/FirebaseManager';

export class AuthManager {
  private firebaseManager: FirebaseManager;

  constructor() {
    this.firebaseManager = new FirebaseManager();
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
    // Restore previous session if valid
    // This would typically involve token validation
    return authData;
  }
}