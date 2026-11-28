import { RAJASTHAN_SCHEMES } from '../data/rajasthan-schemes';
import { UserProfile } from '../models/user-profile.model';

/**
 * Pure eligibility evaluation helper tests covering 4 Rajasthan citizen profiles.
 */
function checkScheme(profile: UserProfile, schemeId: string): { eligible: boolean; reasons: string[] } {
  const scheme = RAJASTHAN_SCHEMES.find(s => s.id === schemeId);
  if (!scheme) throw new Error(`Missing scheme ${schemeId}`);

  const reasons: string[] = [];
  let eligible = true;
  const e = scheme.eligibility;

  if (e.minAge && profile.age && profile.age < e.minAge) {
    eligible = false;
    reasons.push(`Minimum age is ${e.minAge}`);
  }
  if (e.maxAge && profile.age && profile.age > e.maxAge) {
    eligible = false;
    reasons.push(`Maximum age is ${e.maxAge}`);
  }
  if (e.maxAnnualIncome && profile.annualIncome && profile.annualIncome > e.maxAnnualIncome) {
    eligible = false;
    reasons.push(`Max income exceeded`);
  }
  if (e.maxLandHectares && profile.landHoldingHectares && profile.landHoldingHectares > e.maxLandHectares) {
    eligible = false;
    reasons.push(`Max land exceeded`);
  }
  if (e.minLandHectares && profile.landHoldingHectares !== undefined && profile.landHoldingHectares < e.minLandHectares) {
    eligible = false;
    reasons.push(`Min land not met`);
  }
  if (e.categories?.length && profile.category && !e.categories.includes(profile.category)) {
    eligible = false;
    reasons.push(`Category mismatch`);
  }
  if (e.states?.length && !e.states.includes(profile.state)) {
    eligible = false;
    reasons.push(`State mismatch`);
  }
  if (e.occupations?.length && !e.occupations.includes(profile.occupation)) {
    eligible = false;
    reasons.push(`Occupation mismatch`);
  }

  return { eligible, reasons };
}

describe('Rajasthan Farmer Eligibility Dataset & Rules', () => {
  it('should load all 36 schemes across 10 states + Central with valid URLs and documents', () => {
    expect(RAJASTHAN_SCHEMES.length).toBe(36);
    for (const s of RAJASTHAN_SCHEMES) {
      expect(s.id).toBeTruthy();
      expect(s.nameHi).toBeTruthy();
      expect(s.applicationUrl).toMatch(/^https:\/\//);
      expect(s.requiredDocuments.length).toBeGreaterThan(0);
    }
  });

  it('Persona 1: Brijesh (Bhilwara, General, Farmer, 2 acres / 0.81 ha, ₹120k) qualifies for core farmer schemes but not SC/ST Free Boring', () => {
    const brijesh: UserProfile = {
      name: 'Brijesh',
      age: 35,
      gender: 'male',
      state: 'Rajasthan',
      district: 'Bhilwara',
      category: 'General',
      occupation: 'Farmer',
      annualIncome: 120000,
      landHoldingHectares: 0.81,
      crops: ['Wheat'],
      hasAadhaar: true,
      hasBankAccount: true,
      hasKisanCard: false,
    };

    expect(checkScheme(brijesh, 'pm-kisan').eligible).toBe(true);
    expect(checkScheme(brijesh, 'pm-fasal-bima').eligible).toBe(true);
    expect(checkScheme(brijesh, 'kisan-credit-card').eligible).toBe(true);
    expect(checkScheme(brijesh, 'kisan-mitra-urja').eligible).toBe(true);
    expect(checkScheme(brijesh, 'free-boring-tubewell').eligible).toBe(false);
  });

  it('Persona 2: Ramesh (Barmer, SC, Small Farmer, 1.5 ha, ₹90k) qualifies for SC/ST Free Boring', () => {
    const ramesh: UserProfile = {
      name: 'Ramesh',
      age: 42,
      state: 'Rajasthan',
      district: 'Barmer',
      category: 'SC',
      occupation: 'Farmer',
      annualIncome: 90000,
      landHoldingHectares: 1.5,
      hasAadhaar: true,
      hasBankAccount: true,
      hasKisanCard: false,
    };

    expect(checkScheme(ramesh, 'free-boring-tubewell').eligible).toBe(true);
    expect(checkScheme(ramesh, 'tanka-nirman-yojana').eligible).toBe(true);
  });

  it('Persona 3: Sunita (Jaipur, OBC, Agricultural Labourer, 0 ha, ₹80k) qualifies for labourer schemes without land', () => {
    const sunita: UserProfile = {
      name: 'Sunita',
      age: 30,
      gender: 'female',
      state: 'Rajasthan',
      district: 'Jaipur',
      category: 'OBC',
      occupation: 'Agricultural Labourer',
      annualIncome: 80000,
      landHoldingHectares: 0,
      hasAadhaar: true,
      hasBankAccount: true,
      hasKisanCard: false,
    };

    expect(checkScheme(sunita, 'mukhyamantri-krishak-sathi').eligible).toBe(true);
    expect(checkScheme(sunita, 'vishwakarma-kamgar-kalyan').eligible).toBe(true);
    expect(checkScheme(sunita, 'pm-kisan').eligible).toBe(false);
  });

  it('Persona 4: Non-Rajasthan farmer is excluded from Rajasthan state schemes', () => {
    const outside: UserProfile = {
      name: 'Suresh',
      age: 40,
      state: 'Maharashtra',
      category: 'General',
      occupation: 'Farmer',
      annualIncome: 100000,
      landHoldingHectares: 1.0,
      hasAadhaar: true,
      hasBankAccount: true,
      hasKisanCard: false,
    };

    expect(checkScheme(outside, 'pm-kisan').eligible).toBe(true);
    expect(checkScheme(outside, 'kisan-mitra-urja').eligible).toBe(false);
  });
});
