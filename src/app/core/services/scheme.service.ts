import { Injectable, inject, signal } from '@angular/core';
import { GovernmentScheme } from '../models/scheme.model';
import { UserProfile } from '../models/user-profile.model';
import { RAJASTHAN_SCHEMES } from '../data/rajasthan-schemes';
import { FirestoreService } from './firestore.service';
import { FirebaseService } from './firebase.service';

export interface EligibilityResult {
  scheme: GovernmentScheme;
  eligible: boolean;
  reasons: string[];
}

@Injectable({ providedIn: 'root' })
export class SchemeService {
  private readonly firestore = inject(FirestoreService);
  private readonly firebase = inject(FirebaseService);

  readonly schemes = signal<GovernmentScheme[]>(RAJASTHAN_SCHEMES);
  readonly schemesSource = signal<'local' | 'firestore'>('local');
  readonly isLoading = signal<boolean>(false);

  constructor() {
    if (this.firebase.isConfigured()) {
      void this.loadFromFirestore();
    }
  }

  async loadFromFirestore(): Promise<void> {
    if (!this.firebase.isConfigured()) return;
    this.isLoading.set(true);
    try {
      const remote = await this.firestore.getSchemes();
      if (remote.length > 0) {
        this.schemes.set(remote);
        this.schemesSource.set('firestore');
      }
    } catch (err) {
      console.error('Failed to load schemes from Firestore, using local dataset:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async seedSchemesToFirestore(): Promise<void> {
    if (!this.firebase.isConfigured()) return;
    await this.firestore.seedSchemes(RAJASTHAN_SCHEMES);
    this.schemesSource.set('firestore');
  }

  getAllSchemes(): GovernmentScheme[] {
    return this.schemes();
  }

  getSchemeById(id: string): GovernmentScheme | undefined {
    return this.schemes().find(s => s.id === id);
  }

  getSchemesByLevel(level: 'Central' | 'State'): GovernmentScheme[] {
    return this.schemes().filter(s => s.level === level);
  }

  searchSchemes(query: string): GovernmentScheme[] {
    const q = query.toLowerCase().trim();
    const list = this.schemes();
    if (!q) return list;
    return list.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.nameHi.includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.descriptionHi.includes(q) ||
      s.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  checkEligibility(profile: UserProfile, scheme: GovernmentScheme): EligibilityResult {
    const reasons: string[] = [];
    let eligible = true;
    const e = scheme.eligibility;

    if (e.minAge && profile.age && profile.age < e.minAge) {
      eligible = false;
      reasons.push(`Minimum age is ${e.minAge}, you are ${profile.age}`);
    }
    if (e.maxAge && profile.age && profile.age > e.maxAge) {
      eligible = false;
      reasons.push(`Maximum age is ${e.maxAge}, you are ${profile.age}`);
    }
    if (e.maxAnnualIncome && profile.annualIncome && profile.annualIncome > e.maxAnnualIncome) {
      eligible = false;
      reasons.push(`Maximum annual income is ₹${e.maxAnnualIncome.toLocaleString()}, yours is ₹${profile.annualIncome.toLocaleString()}`);
    }
    if (e.maxLandHectares && profile.landHoldingHectares && profile.landHoldingHectares > e.maxLandHectares) {
      eligible = false;
      reasons.push(`Maximum land holding is ${e.maxLandHectares} hectares`);
    }
    if (e.minLandHectares && profile.landHoldingHectares !== undefined && profile.landHoldingHectares < e.minLandHectares) {
      eligible = false;
      reasons.push(`Minimum land holding is ${e.minLandHectares} hectares`);
    }
    if (e.categories && e.categories.length > 0 && profile.category) {
      if (!e.categories.includes(profile.category)) {
        eligible = false;
        reasons.push(`Open to categories: ${e.categories.join(', ')}`);
      }
    }
    if (e.states && e.states.length > 0) {
      if (!e.states.includes(profile.state)) {
        eligible = false;
        reasons.push(`Available only in: ${e.states.join(', ')}`);
      }
    }
    if (e.occupations && e.occupations.length > 0) {
      if (!e.occupations.includes(profile.occupation)) {
        eligible = false;
        reasons.push(`Open to: ${e.occupations.join(', ')}`);
      }
    }
    if (e.genders && e.genders.length > 0 && profile.gender) {
      if (!e.genders.includes(profile.gender)) {
        eligible = false;
        reasons.push(`Open to: ${e.genders.join(', ')}`);
      }
    }

    if (eligible) {
      reasons.push('You meet all eligibility criteria!');
    }

    return { scheme, eligible, reasons };
  }

  getEligibleSchemes(profile: UserProfile): EligibilityResult[] {
    return this.schemes().map(scheme => this.checkEligibility(profile, scheme));
  }
}
