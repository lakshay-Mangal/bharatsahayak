import { Component, inject, signal, effect, untracked, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language.service';
import { ChatService } from '../../core/services/chat.service';
import { VoiceService } from '../../core/services/voice.service';
import { SchemeService } from '../../core/services/scheme.service';
import { AuthService } from '../../core/services/auth.service';
import { FirestoreService } from '../../core/services/firestore.service';
import { EligibilityService } from '../../core/services/eligibility.service';
import { GovernmentScheme, Language } from '../../core/models/scheme.model';
import { ChatAttachment, ChatMessage } from '../../core/models/user-profile.model';

const MAX_ATTACHMENTS = 3;
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB per file
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
]);

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat implements OnDestroy {
  protected readonly lang = inject(LanguageService);
  protected readonly chatService = inject(ChatService);
  protected readonly voice = inject(VoiceService);
  protected readonly eligibility = inject(EligibilityService);
  private readonly schemeService = inject(SchemeService);
  private readonly auth = inject(AuthService);
  private readonly firestore = inject(FirestoreService);

  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly userInput = signal('');
  protected readonly isTyping = signal(false);
  protected readonly profileBadgeVisible = signal(false);
  protected readonly pendingAttachments = signal<ChatAttachment[]>([]);
  protected readonly attachmentError = signal<string | null>(null);
  protected readonly isDragging = signal(false);
  protected readonly lightboxImage = signal<string | null>(null);

  private loadedUid: string | null = null;
  private readonly localChatPrefix = 'bharatsahayak_chat_v1_';

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      const uid = user?.uid ?? null;
      untracked(() => {
        if (uid && uid !== this.loadedUid) {
          this.loadedUid = uid;
          void this.loadHistory(uid);
        } else if (!uid && this.messages().length === 0) {
          this.addWelcomeMessage(false);
        }
      });
    });

    // Reactively localize ONLY the initial welcome bubble when language actually changes
    effect(() => {
      const lang = this.lang.currentLanguage();
      untracked(() => {
        const current = this.messages();
        if (
          current.length === 1 &&
          current[0].sender === 'bot' &&
          current[0].id === 'welcome' &&
          current[0].language !== lang
        ) {
          this.messages.set([this.buildWelcomeMessage()]);
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.voice.stopListening();
    this.voice.stopSpeaking();
  }

  async sendMessage(): Promise<void> {
    const text = this.userInput().trim();
    const attachments = this.pendingAttachments();
    if ((!text && attachments.length === 0) || this.isTyping()) return;

    const historyBeforeSend = this.messages();
    const displayText =
      text ||
      this.lang.translate(
        'Please analyze the attached file(s) and guide me on eligible schemes.',
        'कृपया संलग्न फ़ाइल/फोटो की जांच करें और पात्र योजनाओं के बारे में बताएं।'
      );

    this.addUserMessage(displayText, attachments);
    this.userInput.set('');
    this.pendingAttachments.set([]);
    this.attachmentError.set(null);

    await this.generateBotResponse(text, historyBeforeSend, false, attachments);
  }

  async sendQuickReply(text: string): Promise<void> {
    if (this.isTyping()) return;
    const historyBeforeSend = this.messages();
    this.addUserMessage(text);
    await this.generateBotResponse(text, historyBeforeSend, false, []);
  }

  toggleVoiceInput(): void {
    if (this.voice.isListening()) {
      this.voice.stopListening();
      return;
    }

    this.voice.startListening(this.lang.currentLanguage(), async transcript => {
      if (!transcript || this.isTyping()) return;
      const historyBeforeSend = this.messages();
      this.addUserMessage(transcript);
      await this.generateBotResponse(transcript, historyBeforeSend, true, []);
    });
  }

  async onFilesSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    await this.processFileList(Array.from(input.files));
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  async onDrop(event: DragEvent): Promise<void> {
    event.preventDefault();
    this.isDragging.set(false);
    const files = event.dataTransfer?.files;
    if (files?.length) {
      await this.processFileList(Array.from(files));
    }
  }

  async onPaste(event: ClipboardEvent): Promise<void> {
    const items = event.clipboardData?.items;
    if (!items) return;
    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) pastedFiles.push(file);
      }
    }
    if (pastedFiles.length > 0) {
      event.preventDefault();
      await this.processFileList(pastedFiles);
    }
  }

  removePendingAttachment(index: number): void {
    this.pendingAttachments.update(list => list.filter((_, i) => i !== index));
    this.attachmentError.set(null);
  }

  openLightbox(url: string): void {
    this.lightboxImage.set(url);
  }

  closeLightbox(): void {
    this.lightboxImage.set(null);
  }

  isImageAttachment(att: ChatAttachment): boolean {
    return att.mimeType.startsWith('image/');
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  speakMessage(msg: ChatMessage): void {
    if (this.voice.isSpeaking()) {
      this.voice.stopSpeaking();
      return;
    }
    this.voice.speak(msg.text, this.detectSpeechLanguage(msg.text));
  }

  async clearChat(): Promise<void> {
    this.voice.stopSpeaking();
    this.messages.set([]);
    this.pendingAttachments.set([]);
    this.attachmentError.set(null);
    this.profileBadgeVisible.set(false);
    const uid = this.auth.currentUser()?.uid;
    if (uid) {
      this.clearLocalHistory(uid);
      await this.firestore.clearChatHistory(uid).catch(() => {
        // Local history already cleared
      });
    }
    this.addWelcomeMessage(false);
  }

  getRecommendedSchemes(msg: ChatMessage): GovernmentScheme[] {
    if (!msg.recommendedSchemeIds?.length) return [];
    return msg.recommendedSchemeIds
      .map(id => this.schemeService.getSchemeById(id))
      .filter((s): s is GovernmentScheme => Boolean(s));
  }

  formatMessage(text: string): string {
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const withAllLinks = escaped.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<)]+)/g,
      (
        _match,
        label: string | undefined,
        mdUrl: string | undefined,
        bareUrl: string | undefined
      ) => {
        const href = mdUrl || bareUrl || '';
        const textLabel = label || href;
        return `<a href="${href}" target="_blank" rel="noopener">${textLabel}</a>`;
      }
    );

    return withAllLinks
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/^\s*\*\s+/gm, '• ')
      .replace(/\n/g, '<br>');
  }

  private async processFileList(files: File[]): Promise<void> {
    this.attachmentError.set(null);
    const current = this.pendingAttachments();
    const remainingSlots = MAX_ATTACHMENTS - current.length;

    if (remainingSlots <= 0) {
      this.attachmentError.set(
        this.lang.translate(
          `Maximum ${MAX_ATTACHMENTS} files per message.`,
          `एक संदेश में अधिकतम ${MAX_ATTACHMENTS} फ़ाइलें जोड़ सकते हैं।`
        )
      );
      return;
    }

    const toAdd: ChatAttachment[] = [];
    for (const file of files.slice(0, remainingSlots)) {
      const mimeType = file.type || (file.name.endsWith('.txt') ? 'text/plain' : '');
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        this.attachmentError.set(
          this.lang.translate(
            'Unsupported file type. Upload JPG, PNG, WebP images, PDF, or TXT files.',
            'फ़ाइल प्रकार समर्थित नहीं है। केवल JPG, PNG, WebP फोटो, PDF या TXT फ़ाइल अपलोड करें।'
          )
        );
        continue;
      }

      if (file.size > MAX_FILE_BYTES && !mimeType.startsWith('image/')) {
        this.attachmentError.set(
          this.lang.translate(
            `"${file.name}" is larger than 4 MB. Please upload a smaller file.`,
            `"${file.name}" 4 MB से बड़ा है। कृपया छोटी फ़ाइल अपलोड करें।`
          )
        );
        continue;
      }

      try {
        const processed = mimeType.startsWith('image/')
          ? await this.compressImage(file)
          : await this.readFileAsAttachment(file, mimeType);

        if (processed.size > MAX_FILE_BYTES) {
          this.attachmentError.set(
            this.lang.translate(
              `"${file.name}" exceeds 4 MB even after compression.`,
              `"${file.name}" संपीड़न के बाद भी 4 MB से बड़ा है।`
            )
          );
          continue;
        }
        toAdd.push(processed);
      } catch {
        this.attachmentError.set(
          this.lang.translate(
            `Could not read "${file.name}". Please try another file.`,
            `"${file.name}" पढ़ा नहीं जा सका। कृपया दूसरी फ़ाइल चुनें।`
          )
        );
      }
    }

    if (toAdd.length > 0) {
      this.pendingAttachments.update(list => [...list, ...toAdd]);
    }
  }

  private readFileAsAttachment(file: File, mimeType: string): Promise<ChatAttachment> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const commaIdx = dataUrl.indexOf(',');
        const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
        resolve({
          name: file.name,
          mimeType,
          size: file.size,
          data: base64,
          previewUrl: mimeType.startsWith('image/') ? dataUrl : undefined,
        });
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  private compressImage(file: File): Promise<ChatAttachment> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => {
        const originalDataUrl = String(reader.result || '');
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image'));
        img.onload = () => {
          const maxDim = 1600;
          let { width, height } = img;
          const needsResize = width > maxDim || height > maxDim || file.size > 500 * 1024;

          if (!needsResize) {
            const commaIdx = originalDataUrl.indexOf(',');
            resolve({
              name: file.name,
              mimeType: file.type,
              size: file.size,
              data: commaIdx >= 0 ? originalDataUrl.slice(commaIdx + 1) : originalDataUrl,
              previewUrl: originalDataUrl,
            });
            return;
          }

          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            const commaIdx = originalDataUrl.indexOf(',');
            resolve({
              name: file.name,
              mimeType: file.type,
              size: file.size,
              data: commaIdx >= 0 ? originalDataUrl.slice(commaIdx + 1) : originalDataUrl,
              previewUrl: originalDataUrl,
            });
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const outMime = 'image/jpeg';
          const compressedUrl = canvas.toDataURL(outMime, 0.82);
          const base64 = compressedUrl.slice(compressedUrl.indexOf(',') + 1);
          const estimatedBytes = Math.round((base64.length * 3) / 4);

          resolve({
            name: file.name,
            mimeType: outMime,
            size: estimatedBytes,
            data: base64,
            previewUrl: compressedUrl,
          });
        };
        img.src = originalDataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  private async loadHistory(uid: string): Promise<void> {
    // 1. Instantly restore per-user localStorage chat history (works offline & across route changes/reloads)
    const localSaved = this.readLocalHistory(uid);
    if (localSaved.length > 0) {
      this.messages.set(localSaved);
      this.scrollToBottom();
    } else if (this.messages().length === 0) {
      this.addWelcomeMessage(false);
    }

    // 2. Merge with Cloud Firestore history in the background for cross-device sync
    try {
      const remoteSaved = await this.firestore.getChatHistory(uid);
      if (remoteSaved.length > 0) {
        const mergedMap = new Map<string, ChatMessage>();
        for (const m of localSaved) {
          if (m.id !== 'welcome') mergedMap.set(m.id, m);
        }
        for (const m of remoteSaved) {
          if (m.id !== 'welcome') mergedMap.set(m.id, m);
        }
        const merged = Array.from(mergedMap.values()).sort(
          (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
        );
        if (merged.length > 0) {
          this.messages.set(merged);
          this.saveLocalHistory(uid, merged);
          this.scrollToBottom();
        }
      }
    } catch {
      // Local history remains preserved if Firestore rules block or offline
    }
  }

  private readLocalHistory(uid: string): ChatMessage[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(`${this.localChatPrefix}${uid}`);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Array<Omit<ChatMessage, 'timestamp'> & { timestamp: number }>;
      if (!Array.isArray(parsed)) return [];
      return parsed.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp || Date.now()),
      }));
    } catch {
      return [];
    }
  }

  private saveLocalHistory(uid: string, msgs: ChatMessage[]): void {
    if (typeof window === 'undefined') return;
    try {
      const serializable = msgs
        .filter(m => m.id !== 'welcome')
        .slice(-50)
        .map(m => ({
          id: m.id,
          text: m.text,
          sender: m.sender,
          language: m.language,
          recommendedSchemeIds: m.recommendedSchemeIds,
          attachments: m.attachments?.map(a => ({
            name: a.name,
            mimeType: a.mimeType,
            size: a.size,
          })),
          timestamp: m.timestamp.getTime(),
        }));
      window.localStorage.setItem(`${this.localChatPrefix}${uid}`, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota errors
    }
  }

  private clearLocalHistory(uid: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(`${this.localChatPrefix}${uid}`);
    } catch {
      // Ignore
    }
  }

  private buildWelcomeMessage(): ChatMessage {
    const langCode = this.lang.currentLanguage();
    let welcome: string;
    switch (langCode) {
      case 'hi':
        welcome =
          'नमस्ते! 🙏 मैं भारत सहायक हूँ, आपका सरकारी योजना सहायक। आप लिखकर, बोलकर या किसी दस्तावेज़/फोटो (जैसे खतौनी, आधार, फसल फोटो) को जोड़कर PM-KISAN, फसल बीमा, KCC या अपनी पात्रता के बारे में पूछ सकते हैं।';
        break;
      case 'mwr':
        welcome =
          'खम्मा घणी! 🙏 म्हूं भारत सहायक हूं। आप लिख’र, बोल’र या कागज/फोटो (ज्यां खतौनी, आधार, खेती री फोटो) भेज’र PM-KISAN, फसल बीमा, KCC या आपरी पात्रता रे बारे में पूछ सको हो।';
        break;
      case 'raj':
        welcome =
          'राम-राम सा! 🙏 म्हूं भारत सहायक हूं। आप लिख’र, माइक दबा’र या दस्तावेज़/फोटो अपलोड कर’र PM-KISAN, फसल बीमा, KCC अर राजस्थान री योजनावां रे बारे में पूछ सको हो।';
        break;
      case 'gu':
        welcome =
          'નમસ્તે! 🙏 હું ભારત સહાયક છું, તમારો સરકારી યોજના સહાયક. તમે લખીને, બોલીને અથવા દસ્તાવેજ/ફોટો (જેમ કે જમીનના કાગળ, પાકનો ફોટો) અપલોડ કરીને PM-KISAN, ફસલ બીમા, KCC કે તમારી પાત્રતા વિશે પૂછી શકો છો.';
        break;
      case 'mew':
        welcome =
          'जय एकलिंगजी / राम-राम सा! 🙏 म्हूं भारत सहायक हूं। आप मेवाड़ी में लिख’र, बोल’र या कागज/फोटो भेज’र सरकारी योजनावां री जाणकारी ले सको हो।';
        break;
      case 'hdti':
        welcome =
          'राम-राम सा! 🙏 म्हूं भारत सहायक छूं। आप हाड़ौती में लिख’र, बोल’र या कागज/फोटो भेज’र PM-KISAN, फसल बीमा, चिरंजीवी अर राजस्थान की योजनाएं जाण सको छो।';
        break;
      case 'pa':
        welcome =
          'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! 🙏 ਮੈਂ ਭਾਰਤ ਸਹਾਇਕ ਹਾਂ। ਤੁਸੀਂ ਪੰਜਾਬੀ ਵਿੱਚ ਲਿਖ ਕੇ, ਬੋਲ ਕੇ ਜਾਂ ਦਸਤਾਵੇਜ਼/ਫੋਟੋ ਭੇਜ ਕੇ PM-KISAN, ਫ਼ਸਲ ਬੀਮਾ, KCC ਅਤੇ ਰਾਜਸਥਾਨ ਦੀਆਂ ਯੋਜਨਾਵਾਂ ਬਾਰੇ ਪੁੱਛ ਸਕਦੇ ਹੋ।';
        break;
      case 'ur':
        welcome =
          'السلام علیکم / نمستے! 🙏 میں بھارت سہائک ہوں۔ آپ اردو میں لکھ کر، بول کر یا دستاویز/تصویر بھیج کر PM-KISAN، فصل بیمہ، KCC اور ریاستی اسکیموں کے بارے میں پوچھ سکتے ہیں۔';
        break;
      case 'mr':
        welcome =
          'नमस्कार! 🙏 मी भारत सहायक आहे. तुम्ही मराठीत लिहून, बोलून किंवा ७/१२ उतारा/फोटो पाठवून PM-KISAN, नमो शेतकरी, महाडीबीटी आणि सरकारी योजनांविषयी विचारू शकता.';
        break;
      case 'kn':
        welcome =
          'ನಮಸ್ಕಾರ! 🙏 ನಾನು ಭಾರತ ಸಹಾಯಕ. ನೀವು ಕನ್ನಡದಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ, ಮಾತನಾಡಿ ಅಥವಾ ಪಹಣಿ/ದಾಖಲೆ ಫೋಟೋ ಕಳುಹಿಸಿ PM-KISAN, ಕೃಷಿ ಭಾಗ್ಯ, ಯಶಸ್ವಿನಿ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಬಗ್ಗೆ ಕೇಳಬಹುದು.';
        break;
      case 'ta':
        welcome =
          'வணக்கம்! 🙏 நான் பாரத் சஹாயக். நீங்கள் தமிழில் எழுதி, பேசி அல்லது பட்டா/ஆவணப் புகைப்படம் அனுப்பி PM-KISAN, இலவச விவசாய மின்சாரம், நுண்ணீர் பாசனம் மற்றும் அரசு திட்டங்கள் பற்றி கேட்கலாம்.';
        break;
      case 'te':
        welcome =
          'నమస్కారం! 🙏 నేను భారత్ సహాయక్. మీరు తెలుగులో టైప్ చేసి, మాట్లాడి లేదా పట్టాదారు పాస్‌బుక్/ఫోటో పంపి PM-KISAN, అన్నదాత సుఖీభవ, పంటల బీమా మరియు ప్రభుత్వ పథకాల గురించి అడగవచ్చు.';
        break;
      case 'bn':
        welcome =
          'নমস্কার! 🙏 আমি ভারত সহায়ক। আপনি বাংলায় লিখে, বলে বা পর্চা/নথির ছবি পাঠিয়ে PM-KISAN, কৃষক বন্ধু, বাংলা শস্য বীমা এবং সরকারি প্রকল্প সম্পর্কে জানতে পারেন।';
        break;
      default:
        welcome =
          "Namaste! 🙏 I'm BharatSahayak, your pan-India government scheme assistant across 10 states. Type, tap the mic, or attach a document/photo (Jamabandi, 7/12, RTC, Patta, Parcha, or crop photo) to ask about schemes or farming.";
        break;
    }

    return {
      id: 'welcome',
      text: welcome,
      sender: 'bot',
      timestamp: new Date(),
      language: langCode,
    };
  }

  private addWelcomeMessage(_persist = false): void {
    this.messages.set([this.buildWelcomeMessage()]);
    this.scrollToBottom();
  }

  private detectSpeechLanguage(text: string): Language {
    if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
    if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
    if (/[\u0980-\u09FF]/.test(text)) return 'bn';
    if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
    if (/[\u0A00-\u0A7F]/.test(text)) return 'pa';
    if (/[\u0600-\u06FF]/.test(text)) return 'ur';
    if (/[\u0900-\u097F]/.test(text)) {
      const cur = this.lang.currentLanguage();
      return cur === 'mwr' || cur === 'raj' || cur === 'mew' || cur === 'hdti' || cur === 'mr'
        ? cur
        : 'hi';
    }
    return this.lang.currentLanguage();
  }

  private async generateBotResponse(
    userText: string,
    historyBeforeSend: ChatMessage[],
    usedVoice: boolean,
    attachments: ChatAttachment[]
  ): Promise<void> {
    this.isTyping.set(true);
    try {
      const { reply, profileUpdated, recommendedSchemeIds } = await this.chatService.sendMessage(
        userText,
        historyBeforeSend,
        attachments
      );
      if (profileUpdated) {
        this.profileBadgeVisible.set(true);
      }
      this.addBotMessage(reply, recommendedSchemeIds, true);
      if (usedVoice || this.voice.autoSpeak()) {
        this.voice.speak(reply, this.detectSpeechLanguage(reply));
      }
    } finally {
      this.isTyping.set(false);
    }
  }

  private addUserMessage(text: string, attachments?: ChatAttachment[]): void {
    const msg: ChatMessage = {
      id: `${Date.now()}-u`,
      text,
      sender: 'user',
      timestamp: new Date(),
      language: this.lang.currentLanguage(),
      attachments: attachments?.length ? attachments : undefined,
    };
    this.messages.update(msgs => {
      const cleaned = msgs.filter(m => m.id !== 'welcome');
      const next = [...cleaned, msg];
      const uid = this.auth.currentUser()?.uid;
      if (uid) this.saveLocalHistory(uid, next);
      return next;
    });
    this.scrollToBottom();
    const uid = this.auth.currentUser()?.uid;
    if (uid) {
      void this.firestore.saveChatMessage(uid, msg).catch(() => {
        // Local persistence already succeeded
      });
    }
  }

  private addBotMessage(
    text: string,
    recommendedSchemeIds?: string[],
    persist = true
  ): void {
    const msg: ChatMessage = {
      id: `${Date.now()}-b`,
      text,
      sender: 'bot',
      timestamp: new Date(),
      language: this.detectSpeechLanguage(text),
      recommendedSchemeIds: recommendedSchemeIds?.length ? recommendedSchemeIds : undefined,
    };
    this.messages.update(msgs => {
      const next = [...msgs, msg];
      const uid = this.auth.currentUser()?.uid;
      if (persist && uid) this.saveLocalHistory(uid, next);
      return next;
    });
    this.scrollToBottom();
    const uid = this.auth.currentUser()?.uid;
    if (persist && uid) {
      void this.firestore.saveChatMessage(uid, msg).catch(() => {
        // Local persistence already succeeded
      });
    }
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = document.querySelector('.chat__body');
      if (el) el.scrollTop = el.scrollHeight;
    }, 50);
  }
}
