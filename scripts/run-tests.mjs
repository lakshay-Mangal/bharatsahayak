import assert from 'node:assert/strict';
import { RAJASTHAN_SCHEMES } from '../src/app/core/data/rajasthan-schemes.ts';
import {
  SUPPORTED_LANGUAGES,
  SCHEME_GU_TRANSLATIONS,
  SCHEME_PA_TRANSLATIONS,
  SCHEME_UR_TRANSLATIONS,
  UI_TRANSLATIONS,
} from '../src/app/core/data/translations.ts';
import {
  RAJASTHAN_CENTERS,
  RAJASTHAN_HELPLINES,
  SEASONAL_DEADLINES,
} from '../src/app/core/data/rajasthan-centers.ts';

let passed = 0;
let failed = 0;

function describe(suiteName, fn) {
  console.log(`\nSuite: ${suiteName}`);
  fn();
}

function it(testName, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${testName}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${testName}`);
    console.error(`        ${err instanceof Error ? err.message : String(err)}`);
  }
}

function expect(actual) {
  return {
    toBe(expected) {
      assert.strictEqual(actual, expected);
    },
    toBeTruthy() {
      assert.ok(actual, `Expected truthy value, got ${JSON.stringify(actual)}`);
    },
    toMatch(regex) {
      assert.match(String(actual), regex);
    },
    toBeGreaterThan(expected) {
      assert.ok(actual > expected, `Expected ${actual} > ${expected}`);
    },
  };
}

function checkScheme(profile, schemeId) {
  const scheme = RAJASTHAN_SCHEMES.find(s => s.id === schemeId);
  if (!scheme) throw new Error(`Missing scheme ${schemeId}`);

  const reasons = [];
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

describe('BharatSahayak Schemes, Eligibility, 9 Languages & Rajasthan Hub', () => {
  it('should load all 18 verified schemes with valid URLs and documents', () => {
    expect(RAJASTHAN_SCHEMES.length).toBe(18);
    for (const s of RAJASTHAN_SCHEMES) {
      expect(s.id).toBeTruthy();
      expect(s.nameHi).toBeTruthy();
      expect(s.applicationUrl).toMatch(/^https:\/\//);
      expect(s.requiredDocuments.length).toBeGreaterThan(0);
    }
  });

  it('Persona 1: Brijesh (Bhilwara, General, Farmer, 2 acres / 0.81 ha, ₹120k) qualifies for core + solar + Chiranjeevi schemes', () => {
    const brijesh = {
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
    expect(checkScheme(brijesh, 'pm-kusum-solar').eligible).toBe(true);
    expect(checkScheme(brijesh, 'chiranjeevi-swasthya').eligible).toBe(true);
    expect(checkScheme(brijesh, 'jan-aadhaar-card').eligible).toBe(true);
    expect(checkScheme(brijesh, 'free-boring-tubewell').eligible).toBe(false);
  });

  it('Persona 2: Ramesh (Barmer, SC, Small Farmer, 1.5 ha, ₹90k) qualifies for SC/ST Free Boring & PMAY-G', () => {
    const ramesh = {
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
    expect(checkScheme(ramesh, 'pmay-gramin').eligible).toBe(true);
    expect(checkScheme(ramesh, 'lado-protsahan').eligible).toBe(true);
  });

  it('Persona 3: Sunita (Jaipur, OBC, Agricultural Labourer, 0 ha, ₹40k) qualifies for labourer + pension schemes without land', () => {
    const sunita = {
      name: 'Sunita',
      age: 30,
      gender: 'female',
      state: 'Rajasthan',
      district: 'Jaipur',
      category: 'OBC',
      occupation: 'Agricultural Labourer',
      annualIncome: 40000,
      landHoldingHectares: 0,
      hasAadhaar: true,
      hasBankAccount: true,
      hasKisanCard: false,
    };

    expect(checkScheme(sunita, 'mukhyamantri-krishak-sathi').eligible).toBe(true);
    expect(checkScheme(sunita, 'vishwakarma-kamgar-kalyan').eligible).toBe(true);
    expect(checkScheme(sunita, 'rajasthan-pension').eligible).toBe(true);
    expect(checkScheme(sunita, 'pm-kisan').eligible).toBe(false);
  });

  it('Persona 4: Non-Rajasthan farmer is excluded from Rajasthan state schemes', () => {
    const outside = {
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
    expect(checkScheme(outside, 'chiranjeevi-swasthya').eligible).toBe(false);
  });

  it('9-language support covers en, hi, mwr, raj, gu, mew, hdti, pa, ur across all 18 schemes', () => {
    const codes = SUPPORTED_LANGUAGES.map(l => l.code);
    for (const req of ['en', 'hi', 'mwr', 'raj', 'gu', 'mew', 'hdti', 'pa', 'ur']) {
      expect(codes.includes(req)).toBe(true);
    }
    expect(SUPPORTED_LANGUAGES.find(l => l.code === 'ur')?.dir).toBe('rtl');
    for (const s of RAJASTHAN_SCHEMES) {
      expect(SCHEME_GU_TRANSLATIONS[s.id]?.name).toBeTruthy();
      expect(SCHEME_PA_TRANSLATIONS[s.id]?.name).toBeTruthy();
      expect(SCHEME_PA_TRANSLATIONS[s.id]?.benefits).toBeTruthy();
      expect(SCHEME_UR_TRANSLATIONS[s.id]?.name).toBeTruthy();
      expect(SCHEME_UR_TRANSLATIONS[s.id]?.benefits).toBeTruthy();
    }
    expect(UI_TRANSLATIONS['Home']?.mew).toBeTruthy();
    expect(UI_TRANSLATIONS['Home']?.hdti).toBeTruthy();
    expect(UI_TRANSLATIONS['Home']?.pa).toBeTruthy();
    expect(UI_TRANSLATIONS['Home']?.ur).toBeTruthy();
  });

  it('Rajasthan e-Mitra/KVK directory, helplines, and Kharif/Rabi deadlines are populated', () => {
    expect(RAJASTHAN_CENTERS.length).toBeGreaterThan(10);
    expect(RAJASTHAN_HELPLINES.length).toBeGreaterThan(3);
    expect(SEASONAL_DEADLINES.length).toBeGreaterThan(3);
    for (const d of SEASONAL_DEADLINES) {
      expect(RAJASTHAN_SCHEMES.some(s => s.id === d.schemeId)).toBe(true);
    }
  });
});

console.log(`\nTest Summary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
