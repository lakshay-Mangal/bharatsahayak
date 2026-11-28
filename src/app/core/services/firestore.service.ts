import { Injectable, inject } from '@angular/core';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  orderBy,
  query,
  limit,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { GovernmentScheme, Language } from '../models/scheme.model';
import { ChatAttachment, ChatMessage, UserProfile } from '../models/user-profile.model';

const VALID_LANGUAGES: Language[] = [
  'en',
  'hi',
  'mwr',
  'raj',
  'gu',
  'mew',
  'hdti',
  'pa',
  'ur',
  'mr',
  'kn',
  'ta',
  'te',
  'bn',
];

export type ApplicationStatus = 'interested' | 'documents_ready' | 'applied' | 'approved';

export interface TrackedApplication {
  schemeId: string;
  status: ApplicationStatus;
  referenceNumber: string;
  notes: string;
  updatedAt: number;
}

@Injectable({ providedIn: 'root' })
export class FirestoreService {
  private readonly firebase = inject(FirebaseService);

  async saveUserProfile(uid: string, profile: UserProfile): Promise<void> {
    if (!this.firebase.db) return;
    const userRef = doc(this.firebase.db, 'users', uid);
    await setDoc(
      userRef,
      {
        ...profile,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  async getUserProfile(uid: string): Promise<UserProfile | null> {
    if (!this.firebase.db) return null;
    const userRef = doc(this.firebase.db, 'users', uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  }

  async saveChatMessage(uid: string, message: ChatMessage): Promise<void> {
    if (!this.firebase.db) return;
    const msgRef = doc(this.firebase.db, 'users', uid, 'messages', message.id);
    // Persist attachment metadata only (never store raw base64 document/image blobs in Firestore)
    const attachmentsMeta = (message.attachments || []).map(a => ({
      name: a.name,
      mimeType: a.mimeType,
      size: a.size,
    }));
    await setDoc(msgRef, {
      id: message.id,
      text: message.text,
      sender: message.sender,
      language: message.language,
      recommendedSchemeIds: message.recommendedSchemeIds || [],
      attachments: attachmentsMeta,
      timestamp: message.timestamp.getTime(),
      createdAt: serverTimestamp(),
    });
  }

  async getChatHistory(uid: string): Promise<ChatMessage[]> {
    if (!this.firebase.db) return [];
    const colRef = collection(this.firebase.db, 'users', uid, 'messages');
    const q = query(colRef, orderBy('timestamp', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map(d => {
      const data = d.data();
      const ts = data['timestamp'];
      const date =
        typeof ts === 'number'
          ? new Date(ts)
          : ts instanceof Timestamp
            ? ts.toDate()
            : new Date();
      const rawLang = String(data['language'] || 'en') as Language;
      const language: Language = VALID_LANGUAGES.includes(rawLang) ? rawLang : 'en';
      const rawAtts = Array.isArray(data['attachments'])
        ? (data['attachments'] as ChatAttachment[])
        : undefined;
      return {
        id: String(data['id'] || d.id),
        text: String(data['text'] || ''),
        sender: data['sender'] === 'user' ? 'user' : 'bot',
        language,
        recommendedSchemeIds: Array.isArray(data['recommendedSchemeIds'])
          ? data['recommendedSchemeIds']
          : undefined,
        attachments: rawAtts?.length ? rawAtts : undefined,
        timestamp: date,
      };
    });
  }

  async clearChatHistory(uid: string): Promise<void> {
    if (!this.firebase.db) return;
    const colRef = collection(this.firebase.db, 'users', uid, 'messages');
    const snap = await getDocs(colRef);
    if (snap.empty) return;
    const batch = writeBatch(this.firebase.db);
    snap.docs.forEach(d => batch.delete(doc(this.firebase.db!, 'users', uid, 'messages', d.id)));
    await batch.commit();
  }

  async deleteUserProfile(uid: string): Promise<void> {
    if (!this.firebase.db) return;
    await deleteDoc(doc(this.firebase.db, 'users', uid));
  }

  async saveApplication(uid: string, app: TrackedApplication): Promise<void> {
    if (!this.firebase.db) return;
    const ref = doc(this.firebase.db, 'users', uid, 'applications', app.schemeId);
    await setDoc(
      ref,
      {
        schemeId: app.schemeId,
        status: app.status,
        referenceNumber: app.referenceNumber || '',
        notes: app.notes || '',
        updatedAt: app.updatedAt || Date.now(),
        syncedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  async getApplications(uid: string): Promise<TrackedApplication[]> {
    if (!this.firebase.db) return [];
    const colRef = collection(this.firebase.db, 'users', uid, 'applications');
    const snap = await getDocs(colRef);
    return snap.docs.map(d => {
      const data = d.data();
      const rawStatus = String(data['status'] || 'interested');
      const status: ApplicationStatus =
        rawStatus === 'documents_ready' || rawStatus === 'applied' || rawStatus === 'approved'
          ? rawStatus
          : 'interested';
      return {
        schemeId: String(data['schemeId'] || d.id),
        status,
        referenceNumber: String(data['referenceNumber'] || ''),
        notes: String(data['notes'] || ''),
        updatedAt: typeof data['updatedAt'] === 'number' ? data['updatedAt'] : Date.now(),
      };
    });
  }

  async deleteApplication(uid: string, schemeId: string): Promise<void> {
    if (!this.firebase.db) return;
    await deleteDoc(doc(this.firebase.db, 'users', uid, 'applications', schemeId));
  }

  async getSchemes(): Promise<GovernmentScheme[]> {
    if (!this.firebase.db) return [];
    const schemesCol = collection(this.firebase.db, 'schemes');
    const snap = await getDocs(schemesCol);
    return snap.docs.map(d => d.data() as GovernmentScheme);
  }

  async seedSchemes(schemes: GovernmentScheme[]): Promise<void> {
    if (!this.firebase.db) return;
    const batch = writeBatch(this.firebase.db);
    for (const scheme of schemes) {
      const ref = doc(this.firebase.db, 'schemes', scheme.id);
      batch.set(ref, scheme, { merge: true });
    }
    await batch.commit();
  }
}
