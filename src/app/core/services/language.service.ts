import { Injectable, signal, computed, effect } from '@angular/core';
import { GovernmentScheme, Language, SchemeDocument } from '../models/scheme.model';
import {
  SUPPORTED_LANGUAGES,
  UI_TRANSLATIONS,
  SCHEME_TRANSLATIONS,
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
    return l === 'hi' || l === 'mwr' || l === 'raj' || l === 'mew' || l === 'hdti' || l === 'mr';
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
    const localized = entry?.[lang];
    if (localized) return localized;

    if (lang === 'mwr' || lang === 'raj' || lang === 'mew' || lang === 'hdti' || lang === 'mr') {
      return hi;
    }
    return en;
  }

  schemeName(scheme: GovernmentScheme): string {
    const lang = this.currentLanguage();
    if (lang === 'en') return scheme.name;
    const byLang = SCHEME_TRANSLATIONS[lang]?.[scheme.id]?.name;
    if (byLang) return byLang;
    if (lang === 'hi' || lang === 'mwr' || lang === 'raj' || lang === 'mew' || lang === 'hdti') {
      return scheme.nameHi;
    }
    return scheme.name;
  }

  schemeBenefits(scheme: GovernmentScheme): string {
    const lang = this.currentLanguage();
    if (lang === 'en') return scheme.benefits;
    const byLang = SCHEME_TRANSLATIONS[lang]?.[scheme.id]?.benefits;
    if (byLang) return byLang;
    if (lang === 'hi' || lang === 'mwr' || lang === 'raj' || lang === 'mew' || lang === 'hdti') {
      return scheme.benefitsHi;
    }
    return scheme.benefits;
  }

  schemeDescription(scheme: GovernmentScheme): string {
    const lang = this.currentLanguage();
    if (lang === 'en') return scheme.description;
    const byLang = SCHEME_TRANSLATIONS[lang]?.[scheme.id]?.description;
    if (byLang) return byLang;
    if (lang === 'hi' || lang === 'mwr' || lang === 'raj' || lang === 'mew' || lang === 'hdti') {
      return scheme.descriptionHi;
    }
    return scheme.description;
  }

  docName(doc: SchemeDocument): string {
    const lang = this.currentLanguage();
    if (lang === 'hi' || lang === 'mwr' || lang === 'raj' || lang === 'mew' || lang === 'hdti') {
      return doc.nameHi;
    }
    return doc.name;
  }
}
