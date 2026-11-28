import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { UserProfile } from '../models/user-profile.model';
import { AuthService } from './auth.service';
import { FirestoreService } from './firestore.service';

@Injectable({ providedIn: 'root' })
export class EligibilityService {
  private readonly auth = inject(AuthService);
  private readonly firestore = inject(FirestoreService);

  readonly profile = signal<UserProfile | null>(null);
  readonly isSyncing = signal<boolean>(false);
  readonly lastSynced = signal<Date | null>(null);

  readonly isComplete = computed(() => {
    const p = this.profile();
    if (!p) return false;
    return !!(p.name && p.age && p.state && p.occupation);
  });

  readonly completionPercentage = computed(() => {
    const p = this.profile();
    if (!p) return 0;
    const fields = [
      p.name, p.age, p.gender, p.state, p.district,
      p.category, p.occupation, p.annualIncome,
      p.landHoldingHectares, p.hasAadhaar, p.hasBankAccount
    ];
    const filled = fields.filter(f => f !== undefined && f !== null && f !== '').length;
    return Math.round((filled / fields.length) * 100);
  });

  readonly missingFields = computed(() => {
    const p = this.profile();
    const missing: string[] = [];
    if (!p) return ['name', 'age', 'state', 'occupation'];
    if (!p.name) missing.push('name');
    if (!p.age) missing.push('age');
    if (!p.state) missing.push('state');
    if (!p.occupation) missing.push('occupation');
    if (!p.gender) missing.push('gender');
    if (!p.category) missing.push('category');
    if (!p.annualIncome) missing.push('annualIncome');
    if (!p.landHoldingHectares) missing.push('landHoldingHectares');
    return missing;
  });

  private loadedUid: string | null = null;

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      const uid = user?.uid ?? null;
      if (uid && uid !== this.loadedUid) {
        this.loadedUid = uid;
        void this.loadFromFirestore(uid);
      }
    });
  }

  setProfile(profile: UserProfile): void {
    this.profile.set(profile);
    const user = this.auth.currentUser();
    if (user) {
      void this.persistToFirestore(user.uid, profile);
    }
  }

  updateProfile(partial: Partial<UserProfile>): void {
    const current = this.profile();
    const updated: UserProfile = current
      ? { ...current, ...partial, state: partial.state || current.state || 'Rajasthan' }
      : {
          state: partial.state || 'Rajasthan',
          occupation: '',
          hasAadhaar: false,
          hasBankAccount: false,
          hasKisanCard: false,
          ...partial,
        };
    this.setProfile(updated);
  }

  getProfile(): UserProfile | null {
    return this.profile();
  }

  private async loadFromFirestore(uid: string): Promise<void> {
    this.isSyncing.set(true);
    try {
      const remoteProfile = await this.firestore.getUserProfile(uid);
      if (remoteProfile) {
        this.profile.set(remoteProfile);
        this.lastSynced.set(new Date());
      }
    } catch (err) {
      console.error('Failed to load user profile from Firestore:', err);
    } finally {
      this.isSyncing.set(false);
    }
  }

  private async persistToFirestore(uid: string, profile: UserProfile): Promise<void> {
    this.isSyncing.set(true);
    try {
      await this.firestore.saveUserProfile(uid, profile);
      this.lastSynced.set(new Date());
    } catch (err) {
      console.error('Failed to save user profile to Firestore:', err);
    } finally {
      this.isSyncing.set(false);
    }
  }
}
