import { Injectable, inject, signal, computed } from '@angular/core';
import {
  User,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInAnonymously,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { FirebaseService } from './firebase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly firebase = inject(FirebaseService);

  readonly currentUser = signal<User | null>(null);
  readonly isLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly isConfigured = this.firebase.isConfigured;
  readonly displayName = computed(() => {
    const user = this.currentUser();
    if (!user) return '';
    if (user.isAnonymous) return 'Guest';
    return user.displayName || user.email || 'Citizen';
  });

  private resolveAuthReady!: () => void;
  private readonly authReadyPromise = new Promise<void>(resolve => {
    this.resolveAuthReady = resolve;
  });

  constructor() {
    if (this.firebase.auth) {
      let initialized = false;
      onAuthStateChanged(this.firebase.auth, user => {
        this.currentUser.set(user);
        if (!initialized) {
          initialized = true;
          this.resolveAuthReady();
        }
      });
    } else {
      this.resolveAuthReady();
    }
  }

  waitForAuthReady(): Promise<void> {
    return this.authReadyPromise;
  }

  async signInWithEmail(email: string, password: string): Promise<boolean> {
    if (!this.firebase.auth) {
      this.error.set('Firebase is not configured yet.');
      return false;
    }

    this.isLoading.set(true);
    this.error.set(null);
    try {
      await signInWithEmailAndPassword(this.firebase.auth, email, password);
      return true;
    } catch (err: unknown) {
      this.error.set(this.formatAuthError(err));
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async signUpWithEmail(email: string, password: string, name?: string): Promise<boolean> {
    if (!this.firebase.auth) {
      this.error.set('Firebase is not configured yet.');
      return false;
    }

    this.isLoading.set(true);
    this.error.set(null);
    try {
      const cred = await createUserWithEmailAndPassword(this.firebase.auth, email, password);
      if (name && cred.user) {
        await updateProfile(cred.user, { displayName: name });
        this.currentUser.set({ ...cred.user });
      }
      return true;
    } catch (err: unknown) {
      this.error.set(this.formatAuthError(err));
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async signInWithGoogle(): Promise<boolean> {
    if (!this.firebase.auth) {
      this.error.set('Firebase is not configured yet.');
      return false;
    }

    this.isLoading.set(true);
    this.error.set(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(this.firebase.auth, provider);
      return true;
    } catch (err: unknown) {
      this.error.set(this.formatAuthError(err));
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async signInAsGuest(): Promise<boolean> {
    if (!this.firebase.auth) {
      this.error.set('Firebase is not configured yet.');
      return false;
    }

    this.isLoading.set(true);
    this.error.set(null);
    try {
      await signInAnonymously(this.firebase.auth);
      return true;
    } catch (err: unknown) {
      this.error.set(this.formatAuthError(err));
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    if (!this.firebase.auth) return;
    await signOut(this.firebase.auth);
    this.currentUser.set(null);
  }

  clearError(): void {
    this.error.set(null);
  }

  private formatAuthError(err: unknown): string {
    const message = err instanceof Error ? err.message : 'Authentication failed';
    if (message.includes('auth/invalid-credential') || message.includes('auth/wrong-password')) {
      return 'Invalid email or password.';
    }
    if (message.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists.';
    }
    if (message.includes('auth/weak-password')) {
      return 'Password should be at least 6 characters.';
    }
    if (message.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed before completing.';
    }
    return message;
  }
}
