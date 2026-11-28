import assert from 'node:assert/strict';
import { INDIAN_STATES } from '../src/app/core/models/scheme.model.ts';
import { RAJASTHAN_SCHEMES } from '../src/app/core/data/rajasthan-schemes.ts';
import {
  SUPPORTED_LANGUAGES,
  SCHEME_TRANSLATIONS,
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

  if (e.minAge && profile.age && profile.age < e.minAge) eligible = false;
  if (e.maxAge && profile.age && profile.age > e.maxAge) eligible = false;
  if (e.maxAnnualIncome && profile.annualIncome && profile.annualIncome > e.maxAnnualIncome) eligible = false;
  if (e.maxLandHectares && profile.landHoldingHectares && profile.landHoldingHectares > e.maxLandHectares) eligible = false;
  if (e.minLandHectares && profile.landHoldingHectares !== undefined && profile.landHoldingHectares < e.minLandHectares) eligible = false;
  if (e.categories?.length && profile.category && !e.categories.includes(profile.category)) eligible = false;
  if (e.states?.length && !e.states.includes(profile.state)) eligible = false;
  if (e.occupations?.length && !e.occupations.includes(profile.occupation)) eligible = false;

  return { eligible, reasons };
}

describe('BharatSahayak Pan-India (10 States, 36 Schemes, 14 Languages)', () => {
  it('should load all 36 verified schemes across all 10 major Indian states + Central', () => {
    expect(RAJASTHAN_SCHEMES.length).toBe(36);
    expect(INDIAN_STATES.length).toBe(10);
    for (const s of RAJASTHAN_SCHEMES) {
      expect(s.id).toBeTruthy();
      expect(s.nameHi).toBeTruthy();
      expect(s.applicationUrl).toMatch(/^https:\/\//);
      expect(s.requiredDocuments.length).toBeGreaterThan(0);
    }
    for (const st of INDIAN_STATES) {
      const stateSchemes = RAJASTHAN_SCHEMES.filter(s => s.state === st);
      expect(stateSchemes.length).toBeGreaterThan(1);
    }
  });

  it('Persona 1: Brijesh (Rajasthan, Bhilwara, 0.81 ha) qualifies for Rajasthan + Central, not Maharashtra', () => {
    const brijesh = {
      name: 'Brijesh',
      age: 35,
      state: 'Rajasthan',
      district: 'Bhilwara',
      category: 'General',
      occupation: 'Farmer',
      annualIncome: 120000,
      landHoldingHectares: 0.81,
    };
    expect(checkScheme(brijesh, 'pm-kisan').eligible).toBe(true);
    expect(checkScheme(brijesh, 'chiranjeevi-swasthya').eligible).toBe(true);
    expect(checkScheme(brijesh, 'maharashtra-namo-shetkari').eligible).toBe(false);
  });

  it('Persona 2: Patil (Maharashtra, Pune, 1.5 ha) qualifies for Namo Shetkari + MahaDBT + PM-KISAN', () => {
    const patil = {
      name: 'Suresh Patil',
      age: 40,
      state: 'Maharashtra',
      district: 'Pune',
      category: 'OBC',
      occupation: 'Farmer',
      annualIncome: 150000,
      landHoldingHectares: 1.5,
    };
    expect(checkScheme(patil, 'pm-kisan').eligible).toBe(true);
    expect(checkScheme(patil, 'maharashtra-namo-shetkari').eligible).toBe(true);
    expect(checkScheme(patil, 'maharashtra-mahadbt-krishi').eligible).toBe(true);
    expect(checkScheme(patil, 'gujarat-ikhedut-subsidy').eligible).toBe(false);
  });

  it('Persona 3: Gowda (Karnataka, Mysuru, 1.0 ha) qualifies for Krishi Bhagya + Yashasvini', () => {
    const gowda = {
      name: 'Ramesh Gowda',
      age: 45,
      state: 'Karnataka',
      district: 'Mysuru',
      category: 'General',
      occupation: 'Farmer',
      annualIncome: 180000,
      landHoldingHectares: 1.0,
    };
    expect(checkScheme(gowda, 'karnataka-raitha-shakti').eligible).toBe(true);
    expect(checkScheme(gowda, 'karnataka-yashasvini-health').eligible).toBe(true);
    expect(checkScheme(gowda, 'wb-krishak-bandhu').eligible).toBe(false);
  });

  it('Persona 4: Patel (Gujarat, Rajkot) & Verma (MP, Indore) match their respective state schemes', () => {
    const patel = { age: 38, state: 'Gujarat', occupation: 'Farmer', landHoldingHectares: 2.0 };
    const verma = { age: 42, state: 'Madhya Pradesh', occupation: 'Farmer', landHoldingHectares: 1.2 };
    expect(checkScheme(patel, 'gujarat-ikhedut-subsidy').eligible).toBe(true);
    expect(checkScheme(patel, 'gujarat-mukhyamantri-kisan-sahay').eligible).toBe(true);
    expect(checkScheme(verma, 'mp-mukhyamantri-kisan-kalyan').eligible).toBe(true);
    expect(checkScheme(verma, 'mp-krishi-yantra-anudan').eligible).toBe(true);
  });

  it('14-language support covers all regional scripts across UI and all 36 schemes', () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(14);
    const codes = SUPPORTED_LANGUAGES.map(l => l.code);
    for (const req of ['en', 'hi', 'mwr', 'raj', 'gu', 'mr', 'kn', 'ta', 'te', 'bn', 'pa', 'ur', 'mew', 'hdti']) {
      expect(codes.includes(req)).toBe(true);
    }
    expect(SUPPORTED_LANGUAGES.find(l => l.code === 'ur')?.dir).toBe('rtl');
    for (const code of ['gu', 'pa', 'ur', 'mr', 'kn', 'ta', 'te', 'bn']) {
      for (const s of RAJASTHAN_SCHEMES) {
        expect(SCHEME_TRANSLATIONS[code]?.[s.id]?.name).toBeTruthy();
        expect(SCHEME_TRANSLATIONS[code]?.[s.id]?.benefits).toBeTruthy();
      }
    }
    for (const code of ['mwr', 'raj', 'gu', 'mr', 'kn', 'ta', 'te', 'bn', 'pa', 'ur', 'mew', 'hdti']) {
      expect(UI_TRANSLATIONS['Home']?.[code]).toBeTruthy();
      expect(UI_TRANSLATIONS['Gujarat']?.[code]).toBeTruthy();
    }
  });

  it('All 10 states have KVK/CSC centers, helplines, and valid deadline references', () => {
    for (const st of INDIAN_STATES) {
      const centers = RAJASTHAN_CENTERS.filter(c => c.state === st);
      expect(centers.length).toBeGreaterThan(1);
    }
    expect(RAJASTHAN_HELPLINES.length).toBeGreaterThan(6);
    for (const d of SEASONAL_DEADLINES) {
      expect(RAJASTHAN_SCHEMES.some(s => s.id === d.schemeId)).toBe(true);
    }
  });
});

console.log(`\nTest Summary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
