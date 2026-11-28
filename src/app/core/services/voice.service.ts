import { Injectable, inject, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Language } from '../models/scheme.model';
import { AuthService } from './auth.service';

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionResultItem;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

@Injectable({ providedIn: 'root' })
export class VoiceService {
  private readonly auth = inject(AuthService);

  readonly isRecognitionSupported = signal<boolean>(false);
  readonly isSpeechSupported = signal<boolean>(false);
  readonly isListening = signal<boolean>(false);
  readonly isSpeaking = signal<boolean>(false);
  readonly autoSpeak = signal<boolean>(false);
  readonly voiceEngine = signal<'cloud' | 'browser'>('cloud');
  readonly interimTranscript = signal<string>('');
  readonly voiceError = signal<string | null>(null);

  private recognition: SpeechRecognitionInstance | null = null;
  private SpeechRecognitionCtor: (new () => SpeechRecognitionInstance) | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      };
      this.SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition || null;
      this.isRecognitionSupported.set(Boolean(this.SpeechRecognitionCtor));
      this.isSpeechSupported.set('speechSynthesis' in window || typeof Audio !== 'undefined');
    }
  }

  private getSpeechLocale(language: Language): string {
    if (language === 'gu') return 'gu-IN';
    if (language === 'pa') return 'pa-IN';
    if (language === 'ur') return 'ur-IN';
    if (language === 'mr') return 'mr-IN';
    if (language === 'kn') return 'kn-IN';
    if (language === 'ta') return 'ta-IN';
    if (language === 'te') return 'te-IN';
    if (language === 'bn') return 'bn-IN';
    if (
      language === 'hi' ||
      language === 'mwr' ||
      language === 'raj' ||
      language === 'mew' ||
      language === 'hdti'
    ) {
      return 'hi-IN';
    }
    return 'en-IN';
  }

  private resolveBackendBaseUrl(): string {
    if (environment.production && typeof window !== 'undefined') {
      if (window.location.hostname.endsWith('.run.app')) {
        return '';
      }
    }
    return (environment.functionsBaseUrl || '').replace(/\/$/, '');
  }

  startListening(
    language: Language,
    onFinalTranscript: (transcript: string) => void
  ): void {
    if (!this.SpeechRecognitionCtor) {
      this.voiceError.set('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    this.stopSpeaking();
    this.stopListening();
    this.voiceError.set(null);
    this.interimTranscript.set('');

    const recognition = new this.SpeechRecognitionCtor();
    recognition.lang = this.getSpeechLocale(language);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      finalTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript || '';
        if (result.isFinal) {
          finalTranscript += text;
        } else {
          interim += text;
        }
      }
      this.interimTranscript.set((finalTranscript || interim).trim());
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === 'not-allowed') {
        if (language === 'gu') {
          this.voiceError.set('માઇક્રોફોનની પરવાનગી મળી નથી. કૃપા કરીને બ્રાઉઝરમાં માઇક્રોફોન ચાલુ કરો.');
        } else if (language === 'pa') {
          this.voiceError.set('ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਮਿਲੀ। ਕਿਰਪਾ ਕਰਕੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਚਾਲੂ ਕਰੋ।');
        } else if (language === 'ur') {
          this.voiceError.set('مائیکروفون کی اجازت نہیں ملی۔ براہ کرم براؤزر میں مائیکروفون آن کریں۔');
        } else if (language !== 'en') {
          this.voiceError.set(
            'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र में माइक्रोफ़ोन चालू करें।'
          );
        } else {
          this.voiceError.set(
            'Microphone permission denied. Please allow microphone access in your browser.'
          );
        }
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        this.voiceError.set(`Voice error: ${event.error}`);
      }
      this.isListening.set(false);
    };

    recognition.onend = () => {
      this.isListening.set(false);
      const text = (finalTranscript || this.interimTranscript()).trim();
      this.interimTranscript.set('');
      this.recognition = null;
      if (text) {
        onFinalTranscript(text);
      }
    };

    this.recognition = recognition;
    this.isListening.set(true);
    recognition.start();
  }

  stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore
      }
    }
    this.isListening.set(false);
  }

  async speak(text: string, language: Language): Promise<void> {
    if (!this.isSpeechSupported()) return;

    this.stopSpeaking();
    const cleaned = this.cleanTextForSpeech(text);
    if (!cleaned) return;

    // 1. Try Google Cloud Neural TTS (/speak) first for studio-quality regional voices
    const user = this.auth.currentUser();
    if (user && typeof Audio !== 'undefined') {
      try {
        this.isSpeaking.set(true);
        const token = await user.getIdToken();
        const baseUrl = this.resolveBackendBaseUrl();
        const resp = await fetch(`${baseUrl}/speak`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text: cleaned, language }),
        });

        if (resp.ok) {
          const data = (await resp.json()) as { audioContent?: string; mimeType?: string };
          if (data.audioContent) {
            const binary = atob(data.audioContent);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) {
              bytes[i] = binary.charCodeAt(i);
            }
            const blob = new Blob([bytes], { type: data.mimeType || 'audio/mpeg' });
            const url = URL.createObjectURL(blob);
            this.activeObjectUrl = url;

            const audio = new Audio(url);
            this.activeAudio = audio;
            this.voiceEngine.set('cloud');

            audio.onended = () => this.cleanupAudio();
            audio.onerror = () => {
              this.cleanupAudio();
              this.speakWithBrowser(cleaned, language);
            };
            await audio.play();
            return;
          }
        }
      } catch {
        // Fall through cleanly to browser speechSynthesis
      }
      this.cleanupAudio();
    }

    // 2. Fallback to browser Web Speech Synthesis
    this.speakWithBrowser(cleaned, language);
  }

  private speakWithBrowser(cleaned: string, language: Language): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.isSpeaking.set(false);
      return;
    }

    this.voiceEngine.set('browser');
    const locale = this.getSpeechLocale(language);
    const langPrefix = locale.split('-')[0];
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = locale;
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find(v => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find(v => v.lang.toLowerCase().startsWith(langPrefix));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => this.isSpeaking.set(true);
    utterance.onend = () => this.isSpeaking.set(false);
    utterance.onerror = () => this.isSpeaking.set(false);

    window.speechSynthesis.speak(utterance);
  }

  stopSpeaking(): void {
    this.cleanupAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking.set(false);
  }

  toggleAutoSpeak(): void {
    const next = !this.autoSpeak();
    this.autoSpeak.set(next);
    if (!next) {
      this.stopSpeaking();
    }
  }

  private cleanupAudio(): void {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.src = '';
      } catch {
        // Ignore
      }
      this.activeAudio = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    this.isSpeaking.set(false);
  }

  private cleanTextForSpeech(text: string): string {
    return text
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[*_#`~>]/g, '')
      .replace(/[•✅🔗🙏🏛️🌾📋😊⚠️📄📎]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
