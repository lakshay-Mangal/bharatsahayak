import type { Language } from './scheme.model';

export interface UserProfile {
  name?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  state: string;
  district?: string;
  category?: 'General' | 'SC' | 'ST' | 'OBC';
  occupation: string;
  annualIncome?: number;
  landHoldingHectares?: number;
  crops?: string[];
  hasAadhaar: boolean;
  hasBankAccount: boolean;
  hasKisanCard: boolean;
}

export interface ChatAttachment {
  name: string;
  mimeType: string;
  size: number;
  /** Base64 payload (without data URL prefix), sent to backend only (never saved to Firestore) */
  data?: string;
  /** Local object/data URL for thumbnail preview in UI during session */
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  language: Language;
  recommendedSchemeIds?: string[];
  attachments?: ChatAttachment[];
}
