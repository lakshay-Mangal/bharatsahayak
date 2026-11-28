import { Injectable, signal, computed, effect } from '@angular/core';
import { GovernmentScheme, Language, SchemeDocument } from '../models/scheme.model';
import {
  SUPPORTED_LANGUAGES,
  UI_TRANSLATIONS,
  SCHEME_GU_TRANSLATIONS,
  SCHEME_PA_TRANSLATIONS,
  SCHEME_UR_TRANSLATIONS,
  LanguageOption,
} from '../data/translations';

const STORAGE_KEY = 'bharatsahayak_lang';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages: LanguageOption[] = SUPPORTED_LANGUAGES;
  readonly currentLanguage = signal<Language>(this.loadInitialLanguage());

  readonly isEnglish = computed(() => this.currentLanguage() === 'en');
  readonly isHindi = computed(() => this.currentLanguage() === 'hi');
  readonly isGujarati = computed(() => this.currentLanguage() === 'gu');
  readonly isRtl = computed(() => this.currentLanguage() === 'ur');
  readonly isDevanagari = computed(() => {
    const l = this.currentLanguage();
    return l === 'hi' || l === 'mwr' || l === 'raj' || l === 'mew' || l === 'hdti';
  });

  readonly currentOption = computed(
    () =>
      this.languages.find(l => l.code === this.currentLanguage()) || this.languages[0]
  );

  constructor() {
    effect(() => {
      if (typeof document !== 'undefined') {
        const opt = this.currentOption();
        document.documentElement.dir = opt.dir;
        document.documentElement.lang = opt.code;
      }
    });
  }

  private loadInitialLanguage(): Language {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(STORAGE_KEY) as Language | null;
      if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) {
        return saved;
      }
    }
    return 'en';
  }

  toggle(): void {
    const idx = this.languages.findIndex(l => l.code === this.currentLanguage());
    const next = this.languages[(idx + 1) % this.languages.length];
    this.setLanguage(next.code);
  }

  setLanguage(lang: Language): void {
    this.currentLanguage.set(lang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, lang);
    }
  }

  translate(en: string, hi: string): string {
    const lang = this.currentLanguage();
    if (lang === 'en') return en;
    if (lang === 'hi') return hi;

    const entry = UI_TRANSLATIONS[en];
    if (lang === 'mwr') return entry?.mwr || hi;
    if (lang === 'raj') return entry?.raj || hi;
    if (lang === 'mew') return entry?.mew || hi;
    if (lang === 'hdti') return entry?.hdti || hi;
    if (lang === 'gu') return entry?.gu || en;
    if (lang === 'pa') return entry?.pa || en;
    if (lang === 'ur') return entry?.ur || en;
    return en;
  }

  schemeName(scheme: GovernmentScheme): string {
    const lang = this.currentLanguage();
    if (lang === 'en') return scheme.name;
    if (lang === 'gu') return SCHEME_GU_TRANSLATIONS[scheme.id]?.name || scheme.name;
    if (lang === 'pa') return SCHEME_PA_TRANSLATIONS[scheme.id]?.name || scheme.name;
    if (lang === 'ur') return SCHEME_UR_TRANSLATIONS[scheme.id]?.name || scheme.name;
    return scheme.nameHi;
  }

  schemeBenefits(scheme: GovernmentScheme): string {
    const lang = this.currentLanguage();
    if (lang === 'en') return scheme.benefits;
    if (lang === 'gu') return SCHEME_GU_TRANSLATIONS[scheme.id]?.benefits || scheme.benefits;
    if (lang === 'pa') return SCHEME_PA_TRANSLATIONS[scheme.id]?.benefits || scheme.benefits;
    if (lang === 'ur') return SCHEME_UR_TRANSLATIONS[scheme.id]?.benefits || scheme.benefits;
    return scheme.benefitsHi;
  }

  schemeDescription(scheme: GovernmentScheme): string {
    const lang = this.currentLanguage();
    if (lang === 'en') return scheme.description;
    if (lang === 'gu') return SCHEME_GU_TRANSLATIONS[scheme.id]?.description || scheme.description;
    if (lang === 'pa') return SCHEME_PA_TRANSLATIONS[scheme.id]?.description || scheme.description;
    if (lang === 'ur') return SCHEME_UR_TRANSLATIONS[scheme.id]?.description || scheme.description;
    return scheme.descriptionHi;
  }

  docName(doc: SchemeDocument): string {
    const lang = this.currentLanguage();
    if (lang === 'en' || lang === 'gu' || lang === 'pa' || lang === 'ur') return doc.name;
    return doc.nameHi;
  }
}
