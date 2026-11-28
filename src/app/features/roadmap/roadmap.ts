import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LanguageService } from '../../core/services/language.service';
import { SchemeService } from '../../core/services/scheme.service';
import { AuthService } from '../../core/services/auth.service';
import { EligibilityService } from '../../core/services/eligibility.service';
import { ApplicationTrackerService } from '../../core/services/application-tracker.service';
import { buildGoogleMapsSearchUrl } from '../../core/data/rajasthan-centers';
import { GovernmentScheme } from '../../core/models/scheme.model';
import { UserProfile } from '../../core/models/user-profile.model';

export interface DocScanResult {
  status: 'valid' | 'needs_attention' | 'mismatch';
  matchedDocument: string | null;
  detectedType: string;
  summary: string;
  issues: string[];
  fileName: string;
}

@Component({
  selector: 'app-roadmap',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './roadmap.html',
  styleUrl: './roadmap.scss',
})
export class Roadmap {
  protected readonly lang = inject(LanguageService);
  protected readonly tracker = inject(ApplicationTrackerService);
  private readonly schemeService = inject(SchemeService);
  private readonly auth = inject(AuthService);
  private readonly eligibility = inject(EligibilityService);
  private readonly route = inject(ActivatedRoute);

  protected readonly schemes = this.schemeService.schemes;
  protected readonly selectedSchemeId = signal<string>('');
  protected readonly checkedDocs = signal<Set<string>>(new Set());
  protected readonly isScanning = signal<boolean>(false);
  protected readonly scanError = signal<string | null>(null);
  protected readonly scanResults = signal<DocScanResult[]>([]);

  protected readonly selectedScheme = computed<GovernmentScheme | undefined>(() => {
    const id = this.selectedSchemeId();
    return id ? this.schemeService.getSchemeById(id) : undefined;
  });

  protected readonly emitraMapsUrl = computed(() => {
    const profile = this.eligibility.profile();
    const state = this.selectedScheme()?.state || profile?.state || 'India';
    const district = profile?.district ? `${profile.district} ` : '';
    const kiosk = state === 'Rajasthan' ? 'e-Mitra' : 'CSC citizen service center';
    return buildGoogleMapsSearchUrl(`${kiosk} near ${district}${state}`);
  });

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      const id = params.get('scheme');
      if (id && this.schemeService.getSchemeById(id)) {
        this.selectedSchemeId.set(id);
        this.checkedDocs.set(new Set());
        this.scanResults.set([]);
        this.scanError.set(null);
      }
    });
  }

  onSchemeChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedSchemeId.set(value);
    this.checkedDocs.set(new Set());
    this.scanResults.set([]);
    this.scanError.set(null);
  }

  toggleDoc(docName: string): void {
    this.checkedDocs.update(set => {
      const newSet = new Set(set);
      if (newSet.has(docName)) {
        newSet.delete(docName);
      } else {
        newSet.add(docName);
      }
      return newSet;
    });
  }

  isDocChecked(docName: string): boolean {
    return this.checkedDocs().has(docName);
  }

  getOccupationsText(scheme: GovernmentScheme): string {
    return scheme.eligibility.occupations?.join(', ') ?? '';
  }

  getCategoriesText(scheme: GovernmentScheme): string {
    return scheme.eligibility.categories?.join(', ') ?? '';
  }

  trackCurrentScheme(scheme: GovernmentScheme): void {
    const allChecked =
      scheme.requiredDocuments.length > 0 &&
      scheme.requiredDocuments.every(d => this.checkedDocs().has(d.name));
    this.tracker.trackScheme(scheme.id, allChecked ? 'documents_ready' : 'interested');
  }

  printPdf(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  getWhatsAppShareUrl(scheme: GovernmentScheme): string {
    const docsList = scheme.requiredDocuments
      .map(d => `${this.isDocChecked(d.name) ? '✅' : '⬜'} ${this.lang.docName(d)}`)
      .join('\n');

    const lines = [
      `🏛️ *${this.lang.schemeName(scheme)}*`,
      `💰 ${this.lang.schemeBenefits(scheme)}`,
      '',
      `📋 *${this.lang.translate('Required Documents', 'आवश्यक दस्तावेज़')}:*`,
      docsList,
      '',
      `🔗 ${scheme.applicationUrl}`,
      scheme.helplineNumber ? `📞 Helpline: ${scheme.helplineNumber}` : '',
      '— Shared via BharatSahayak',
    ].filter(Boolean);

    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  async onDocumentFileSelected(event: Event, scheme: GovernmentScheme): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    this.scanError.set(null);
    const mimeType = file.type || (file.name.endsWith('.txt') ? 'text/plain' : '');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain'];
    if (!allowed.includes(mimeType)) {
      this.scanError.set(
        this.lang.translate(
          'Please upload a JPG, PNG, WebP image, PDF, or TXT document.',
          'कृपया JPG, PNG, WebP फोटो, PDF या TXT दस्तावेज़ अपलोड करें।'
        )
      );
      return;
    }

    if (file.size > 4 * 1024 * 1024 && !mimeType.startsWith('image/')) {
      this.scanError.set(
        this.lang.translate(
          'File must be smaller than 4 MB.',
          'फ़ाइल 4 MB से छोटी होनी चाहिए।'
        )
      );
      return;
    }

    this.isScanning.set(true);
    try {
      const encoded = mimeType.startsWith('image/')
        ? await this.encodeAndCompressImage(file)
        : await this.encodeFile(file, mimeType);

      const user = this.auth.currentUser();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (user) {
        headers['Authorization'] = `Bearer ${await user.getIdToken()}`;
      }

      const baseUrl = this.resolveBackendBaseUrl();
      const resp = await fetch(`${baseUrl}/verifyDocument`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          schemeName: scheme.name,
          requiredDocuments: scheme.requiredDocuments.map(d => d.name),
          language: this.lang.currentLanguage(),
          attachment: {
            name: file.name,
            mimeType: encoded.mimeType,
            data: encoded.base64,
          },
        }),
      });

      const data = (await resp.json()) as {
        status?: 'valid' | 'needs_attention' | 'mismatch';
        matchedDocument?: string | null;
        detectedType?: string;
        summary?: string;
        issues?: string[];
        profileUpdates?: Partial<UserProfile>;
        error?: string;
      };

      if (!resp.ok) {
        this.scanError.set(data.error || 'Document scan failed. Please try again.');
        return;
      }

      const result: DocScanResult = {
        status: data.status || 'needs_attention',
        matchedDocument: data.matchedDocument ?? null,
        detectedType: data.detectedType || file.name,
        summary: data.summary || '',
        issues: data.issues || [],
        fileName: file.name,
      };

      this.scanResults.update(list => [result, ...list.slice(0, 4)]);

      // Auto-check off matched document if verified ready!
      if (result.status === 'valid' && result.matchedDocument) {
        this.checkedDocs.update(set => {
          const next = new Set(set);
          next.add(result.matchedDocument!);
          return next;
        });
      }

      // Auto-sync any extracted farmer profile fields
      if (data.profileUpdates && Object.keys(data.profileUpdates).length > 0) {
        this.eligibility.updateProfile(data.profileUpdates);
      }
    } catch {
      this.scanError.set(
        this.lang.translate(
          'Could not connect to AI Document Scanner. Check your connection and try again.',
          'AI दस्तावेज़ स्कैनर से संपर्क नहीं हो सका। कृपया इंटरनेट जांचें।'
        )
      );
    } finally {
      this.isScanning.set(false);
    }
  }

  private resolveBackendBaseUrl(): string {
    if (environment.production && typeof window !== 'undefined') {
      if (window.location.hostname.endsWith('.run.app')) {
        return '';
      }
    }
    return (environment.functionsBaseUrl || '').replace(/\/$/, '');
  }

  private encodeFile(file: File, mimeType: string): Promise<{ base64: string; mimeType: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => {
        const str = String(reader.result || '');
        resolve({ base64: str.slice(str.indexOf(',') + 1), mimeType });
      };
      reader.readAsDataURL(file);
    });
  }

  private encodeAndCompressImage(file: File): Promise<{ base64: string; mimeType: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image'));
        img.onload = () => {
          const maxDim = 1600;
          let { width, height } = img;
          if (width <= maxDim && height <= maxDim && file.size <= 500 * 1024) {
            resolve({ base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mimeType: file.type });
            return;
          }
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mimeType: file.type });
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const out = canvas.toDataURL('image/jpeg', 0.82);
          resolve({ base64: out.slice(out.indexOf(',') + 1), mimeType: 'image/jpeg' });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }
}
