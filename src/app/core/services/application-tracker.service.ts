import { Injectable, inject, signal, effect } from '@angular/core';
import { AuthService } from './auth.service';
import { FirestoreService, TrackedApplication, ApplicationStatus } from './firestore.service';

const LOCAL_STORAGE_KEY = 'bharatsahayak_tracked_apps';

@Injectable({ providedIn: 'root' })
export class ApplicationTrackerService {
  private readonly auth = inject(AuthService);
  private readonly firestore = inject(FirestoreService);

  readonly applications = signal<TrackedApplication[]>(this.loadLocal());
  private loadedUid: string | null = null;

  constructor() {
    effect(() => {
      const uid = this.auth.currentUser()?.uid ?? null;
      if (uid && uid !== this.loadedUid) {
        this.loadedUid = uid;
        void this.loadFromCloud(uid);
      }
    });
  }

  isTracked(schemeId: string): boolean {
    return this.applications().some(a => a.schemeId === schemeId);
  }

  getApplication(schemeId: string): TrackedApplication | undefined {
    return this.applications().find(a => a.schemeId === schemeId);
  }

  trackScheme(schemeId: string, initialStatus: ApplicationStatus = 'interested'): void {
    const existing = this.getApplication(schemeId);
    if (existing) return;

    const entry: TrackedApplication = {
      schemeId,
      status: initialStatus,
      referenceNumber: '',
      notes: '',
      updatedAt: Date.now(),
    };
    this.upsertLocal(entry);
    void this.persistCloud(entry);
  }

  updateApplication(
    schemeId: string,
    patch: Partial<Pick<TrackedApplication, 'status' | 'referenceNumber' | 'notes'>>
  ): void {
    const existing = this.getApplication(schemeId);
    const updated: TrackedApplication = {
      schemeId,
      status: patch.status ?? existing?.status ?? 'interested',
      referenceNumber: patch.referenceNumber ?? existing?.referenceNumber ?? '',
      notes: patch.notes ?? existing?.notes ?? '',
      updatedAt: Date.now(),
    };
    this.upsertLocal(updated);
    void this.persistCloud(updated);
  }

  removeApplication(schemeId: string): void {
    this.applications.update(list => {
      const next = list.filter(a => a.schemeId !== schemeId);
      this.saveLocal(next);
      return next;
    });
    const uid = this.auth.currentUser()?.uid;
    if (uid) {
      void this.firestore.deleteApplication(uid, schemeId).catch(() => {
        // Ignore if rules block or offline
      });
    }
  }

  private upsertLocal(entry: TrackedApplication): void {
    this.applications.update(list => {
      const others = list.filter(a => a.schemeId !== entry.schemeId);
      const next = [entry, ...others].sort((a, b) => b.updatedAt - a.updatedAt);
      this.saveLocal(next);
      return next;
    });
  }

  private async loadFromCloud(uid: string): Promise<void> {
    try {
      const remote = await this.firestore.getApplications(uid);
      if (remote.length > 0) {
        const merged = new Map<string, TrackedApplication>();
        for (const item of this.applications()) merged.set(item.schemeId, item);
        for (const item of remote) {
          const cur = merged.get(item.schemeId);
          if (!cur || item.updatedAt >= cur.updatedAt) {
            merged.set(item.schemeId, item);
          }
        }
        const sorted = Array.from(merged.values()).sort((a, b) => b.updatedAt - a.updatedAt);
        this.applications.set(sorted);
        this.saveLocal(sorted);
      }
    } catch {
      // Fallback gracefully to localStorage if rules haven't been updated yet
    }
  }

  private async persistCloud(entry: TrackedApplication): Promise<void> {
    const uid = this.auth.currentUser()?.uid;
    if (!uid) return;
    try {
      await this.firestore.saveApplication(uid, entry);
    } catch {
      // LocalStorage copy remains preserved
    }
  }

  private loadLocal(): TrackedApplication[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveLocal(items: TrackedApplication[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }
}
