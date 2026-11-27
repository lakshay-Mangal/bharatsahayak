import { Injectable, signal } from '@angular/core';
import { FirebaseApp, initializeApp, getApps, getApp } from 'firebase/app';
import { Auth, getAuth, connectAuthEmulator } from 'firebase/auth';
import { Firestore, getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  readonly isConfigured = signal<boolean>(false);
  readonly app: FirebaseApp | null = null;
  readonly auth: Auth | null = null;
  readonly db: Firestore | null = null;

  private emulatorsConnected = false;

  constructor() {
    const cfg = environment.firebase;
    const configured =
      Boolean(cfg.apiKey) &&
      !cfg.apiKey.startsWith('YOUR_') &&
      Boolean(cfg.projectId) &&
      !cfg.projectId.startsWith('YOUR_');

    if (!configured && !environment.useEmulators) {
      this.isConfigured.set(false);
      return;
    }

    try {
      this.app = getApps().length ? getApp() : initializeApp(cfg);
      this.auth = getAuth(this.app);
      this.db = getFirestore(this.app);

      if (environment.useEmulators && !this.emulatorsConnected) {
        connectAuthEmulator(this.auth, 'http://127.0.0.1:9099', { disableWarnings: true });
        connectFirestoreEmulator(this.db, '127.0.0.1', 8080);
        this.emulatorsConnected = true;
      }

      this.isConfigured.set(true);
    } catch (error) {
      console.error('Firebase initialization failed:', error);
      this.isConfigured.set(false);
    }
  }
}
