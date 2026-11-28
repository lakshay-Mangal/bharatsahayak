import { Component, inject, signal, computed, effect, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { INDIAN_STATES } from '../../core/models/scheme.model';
import { LanguageService } from '../../core/services/language.service';
import { SchemeService, EligibilityResult } from '../../core/services/scheme.service';
import { EligibilityService } from '../../core/services/eligibility.service';
import { ApplicationTrackerService } from '../../core/services/application-tracker.service';
import { UserProfile } from '../../core/models/user-profile.model';

@Component({
  selector: 'app-eligibility',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './eligibility.html',
  styleUrl: './eligibility.scss',
})
export class Eligibility {
  protected readonly lang = inject(LanguageService);
  protected readonly tracker = inject(ApplicationTrackerService);
  private readonly schemeService = inject(SchemeService);
  private readonly eligibilityService = inject(EligibilityService);

  protected readonly states = INDIAN_STATES;
  protected readonly currentStep = signal(1);
  protected readonly showResults = signal(false);
  protected readonly results = signal<EligibilityResult[]>([]);

  // Form fields
  protected readonly name = signal('');
  protected readonly age = signal<number | null>(null);
  protected readonly gender = signal('');
  protected readonly category = signal('');
  protected readonly state = signal<string>('Rajasthan');
  protected readonly district = signal('');
  protected readonly occupation = signal('Farmer');
  protected readonly annualIncome = signal<number | null>(null);
  protected readonly landHolding = signal<number | null>(null);
  protected readonly hasAadhaar = signal(false);
  protected readonly hasBankAccount = signal(false);
  protected readonly hasKisanCard = signal(false);
  protected readonly crops = signal('');

  protected readonly eligibleCount = computed(() =>
    this.results().filter(r => r.eligible).length
  );

  constructor() {
    effect(() => {
      const p = this.eligibilityService.profile();
      if (!p) return;
      untracked(() => {
        if (p.name && !this.name()) this.name.set(p.name);
        if (p.age !== undefined && this.age() === null) this.age.set(p.age);
        if (p.gender && !this.gender()) this.gender.set(p.gender);
        if (p.category && !this.category()) this.category.set(p.category);
        if (p.state && this.state() === 'Rajasthan' && p.state !== 'Rajasthan') {
          this.state.set(p.state);
        }
        if (p.district && !this.district()) this.district.set(p.district);
        if (p.occupation && this.occupation() === 'Farmer') this.occupation.set(p.occupation);
        if (p.annualIncome !== undefined && this.annualIncome() === null) {
          this.annualIncome.set(p.annualIncome);
        }
        if (p.landHoldingHectares !== undefined && this.landHolding() === null) {
          this.landHolding.set(p.landHoldingHectares);
        }
        if (p.crops?.length && !this.crops()) this.crops.set(p.crops.join(', '));
        if (p.hasAadhaar && !this.hasAadhaar()) this.hasAadhaar.set(true);
        if (p.hasBankAccount && !this.hasBankAccount()) this.hasBankAccount.set(true);
        if (p.hasKisanCard && !this.hasKisanCard()) this.hasKisanCard.set(true);
      });
    });
  }

  nextStep(): void {
    if (this.currentStep() < 4) {
      this.currentStep.update(s => s + 1);
    }
  }

  prevStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update(s => s - 1);
    }
  }

  checkEligibility(): void {
    const profile: UserProfile = {
      name: this.name(),
      age: this.age() ?? undefined,
      gender: this.gender() as UserProfile['gender'],
      state: this.state() || 'Rajasthan',
      district: this.district(),
      category: this.category() as UserProfile['category'],
      occupation: this.occupation(),
      annualIncome: this.annualIncome() ?? undefined,
      landHoldingHectares: this.landHolding() ?? undefined,
      crops: this.crops() ? this.crops().split(',').map(c => c.trim()) : [],
      hasAadhaar: this.hasAadhaar(),
      hasBankAccount: this.hasBankAccount(),
      hasKisanCard: this.hasKisanCard(),
    };

    this.eligibilityService.setProfile(profile);
    // Show Central schemes + schemes for the user's selected state so results are focused and relevant
    const relevantSchemes = this.schemeService
      .getAllSchemes()
      .filter(s => s.level === 'Central' || s.state === profile.state);
    const results = relevantSchemes.map(s => this.schemeService.checkEligibility(profile, s));
    this.results.set(results.sort((a, b) => (b.eligible ? 1 : 0) - (a.eligible ? 1 : 0)));
    this.showResults.set(true);
  }

  printReport(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  getWhatsAppReportUrl(): string {
    const eligible = this.results().filter(r => r.eligible);
    const lines = [
      `🌾 *BharatSahayak Eligibility Report* (${this.name() || 'Farmer'}, ${this.district() ? this.district() + ', ' : ''}${this.state()})`,
      `✅ Eligible for ${eligible.length}/${this.results().length} schemes:`,
      '',
      ...eligible.slice(0, 8).map(r => `• ${this.lang.schemeName(r.scheme)} — ${r.scheme.applicationUrl}`),
      '',
      'Open full guide: https://bharatsahayak-661545199631.us-central1.run.app',
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  startOver(): void {
    this.currentStep.set(1);
    this.showResults.set(false);
    this.results.set([]);
    this.name.set('');
    this.age.set(null);
    this.gender.set('');
    this.category.set('');
    this.state.set('Rajasthan');
    this.district.set('');
    this.occupation.set('Farmer');
    this.annualIncome.set(null);
    this.landHolding.set(null);
    this.hasAadhaar.set(false);
    this.hasBankAccount.set(false);
    this.hasKisanCard.set(false);
    this.crops.set('');
  }
}
