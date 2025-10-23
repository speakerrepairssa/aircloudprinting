import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { signInWithEmailAndPassword } from 'firebase/auth';

interface StoredCredentials {
  email: string;
  password: string;
  token?: string;
}

export class AuthManager {
  private credentialsPath: string;

  constructor() {
    const configDir = path.join(os.homedir(), '.webcloudprint');
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }
    this.credentialsPath = path.join(configDir, 'credentials.json');
  }

  async login(email: string, password: string): Promise<void> {
    try {
      // Store credentials (in production, you'd want to encrypt these)
      const credentials: StoredCredentials = {
        email,
        password
      };

      fs.writeFileSync(this.credentialsPath, JSON.stringify(credentials, null, 2));
      console.log('Credentials stored successfully');
    } catch (error: any) {
      throw new Error(`Login failed: ${error.message}`);
    }
  }

  async logout(): Promise<void> {
    try {
      if (fs.existsSync(this.credentialsPath)) {
        fs.unlinkSync(this.credentialsPath);
      }
    } catch (error: any) {
      throw new Error(`Logout failed: ${error.message}`);
    }
  }

  async isAuthenticated(): Promise<boolean> {
    return fs.existsSync(this.credentialsPath);
  }

  async getStoredCredentials(): Promise<StoredCredentials | null> {
    try {
      if (!fs.existsSync(this.credentialsPath)) {
        return null;
      }

      const data = fs.readFileSync(this.credentialsPath, 'utf8');
      return JSON.parse(data) as StoredCredentials;
    } catch (error) {
      return null;
    }
  }
}