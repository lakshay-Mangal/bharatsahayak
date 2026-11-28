export interface SchemeDocument {
  name: string;
  nameHi: string;
  description?: string;
}

export interface SchemeEligibility {
  minAge?: number;
  maxAge?: number;
  maxLandHectares?: number;
  minLandHectares?: number;
  maxAnnualIncome?: number;
  categories?: string[];
  genders?: string[];
  states?: string[];
  occupations?: string[];
}

export interface GovernmentScheme {
  id: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  level: 'Central' | 'State';
  state?: string;
  ministry: string;
  benefits: string;
  benefitsHi: string;
  eligibility: SchemeEligibility;
  requiredDocuments: SchemeDocument[];
  applicationUrl: string;
  helplineNumber?: string;
  tags: string[];
}

export type Language =
  | 'en'
  | 'hi'
  | 'mwr'
  | 'raj'
  | 'gu'
  | 'mew'
  | 'hdti'
  | 'pa'
  | 'ur'
  | 'mr'
  | 'kn'
  | 'ta'
  | 'te'
  | 'bn';

export const INDIAN_STATES = [
  'Rajasthan',
  'Gujarat',
  'Maharashtra',
  'Karnataka',
  'Madhya Pradesh',
  'Uttar Pradesh',
  'Punjab',
  'Tamil Nadu',
  'Andhra Pradesh',
  'West Bengal',
] as const;

export type SupportedState = (typeof INDIAN_STATES)[number];
