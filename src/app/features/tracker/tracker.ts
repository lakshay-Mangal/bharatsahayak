import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { INDIAN_STATES } from '../../core/models/scheme.model';
import { LanguageService } from '../../core/services/language.service';
import { SchemeService } from '../../core/services/scheme.service';
import { EligibilityService } from '../../core/services/eligibility.service';
import { ApplicationTrackerService } from '../../core/services/application-tracker.service';
import { ApplicationStatus } from '../../core/services/firestore.service';
import {
  RAJASTHAN_CENTERS,
  RAJASTHAN_HELPLINES,
  SEASONAL_DEADLINES,
  buildGoogleMapsSearchUrl,
} from '../../core/data/rajasthan-centers';

@Component({
  selector: 'app-tracker',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './tracker.html',
  styleUrl: './tracker.scss',
})
export class Tracker {
  protected readonly lang = inject(LanguageService);
  protected readonly schemeService = inject(SchemeService);
  protected readonly tracker = inject(ApplicationTrackerService);
  private readonly eligibility = inject(EligibilityService);

  protected readonly states = INDIAN_STATES;
  protected readonly activeTab = signal<'applications' | 'deadlines' | 'centers'>('applications');
  protected readonly selectedAddSchemeId = signal<string>('');
  protected readonly selectedState = signal<string>(
    this.matchInitialState(this.eligibility.profile()?.state)
  );
  protected readonly selectedDistrict = signal<string>(
    this.matchInitialDistrict(
      this.matchInitialState(this.eligibility.profile()?.state),
      this.eligibility.profile()?.district
    )
  );
  protected readonly webhookCopied = signal<boolean>(false);

  protected readonly helplines = RAJASTHAN_HELPLINES;
  protected readonly deadlines = SEASONAL_DEADLINES;
  protected readonly whatsappWebhookUrl =
    'https://bharatsahayak-661545199631.us-central1.run.app/whatsappWebhook';

  protected readonly statuses: Array<{ value: ApplicationStatus; en: string; hi: string }> = [
    { value: 'interested', en: 'Interested', hi: 'रुचि है' },
    { value: 'documents_ready', en: 'Documents Ready', hi: 'दस्तावेज़ तैयार' },
    { value: 'applied', en: 'Applied', hi: 'आवेदन किया' },
    { value: 'approved', en: 'Approved / Receiving Benefit', hi: 'स्वीकृत / लाभ मिल रहा' },
  ];

  protected readonly stateCenters = computed(() => {
    const st = this.selectedState();
    const list = RAJASTHAN_CENTERS.filter(c => c.state === st);
    return list.length > 0 ? list : RAJASTHAN_CENTERS;
  });

  protected readonly activeCenter = computed(() => {
    const list = this.stateCenters();
    const dist = this.selectedDistrict();
    return list.find(c => c.district === dist) || list[0];
  });

  protected readonly untrackedSchemes = computed(() => {
    const trackedIds = new Set(this.tracker.applications().map(a => a.schemeId));
    return this.schemeService.schemes().filter(s => !trackedIds.has(s.id));
  });

  setTab(tab: 'applications' | 'deadlines' | 'centers'): void {
    this.activeTab.set(tab);
  }

  onStateSelect(newState: string): void {
    this.selectedState.set(newState);
    const first = RAJASTHAN_CENTERS.find(c => c.state === newState);
    if (first) {
      this.selectedDistrict.set(first.district);
    }
  }

  addSelectedScheme(): void {
    const id = this.selectedAddSchemeId();
    if (!id) return;
    this.tracker.trackScheme(id, 'interested');
    this.selectedAddSchemeId.set('');
  }

  onStatusChange(schemeId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as ApplicationStatus;
    this.tracker.updateApplication(schemeId, { status });
  }

  onRefChange(schemeId: string, event: Event): void {
    const referenceNumber = (event.target as HTMLInputElement).value;
    this.tracker.updateApplication(schemeId, { referenceNumber });
  }

  onNotesChange(schemeId: string, event: Event): void {
    const notes = (event.target as HTMLInputElement).value;
    this.tracker.updateApplication(schemeId, { notes });
  }

  getMapsUrl(query: string): string {
    return buildGoogleMapsSearchUrl(query);
  }

  async copyWebhookUrl(): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(this.whatsappWebhookUrl);
      this.webhookCopied.set(true);
      setTimeout(() => this.webhookCopied.set(false), 2500);
    }
  }

  private matchInitialState(profileState?: string): string {
    if (!profileState) return 'Rajasthan';
    const match = INDIAN_STATES.find(s => s.toLowerCase() === profileState.toLowerCase());
    return match || 'Rajasthan';
  }

  private matchInitialDistrict(state: string, profileDistrict?: string): string {
    const inState = RAJASTHAN_CENTERS.filter(c => c.state === state);
    if (profileDistrict) {
      const lower = profileDistrict.toLowerCase();
      const match = inState.find(
        c => c.district.toLowerCase() === lower || lower.includes(c.district.toLowerCase())
      );
      if (match) return match.district;
    }
    return inState[0]?.district || RAJASTHAN_CENTERS[0].district;
  }
}
