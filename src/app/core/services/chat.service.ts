import { Injectable, inject, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { EligibilityService } from './eligibility.service';
import { LanguageService } from './language.service';
import { SchemeService } from './scheme.service';
import { ChatAttachment, ChatMessage, UserProfile } from '../models/user-profile.model';

export interface ChatReply {
  reply: string;
  source: 'gemini' | 'local';
  profileUpdated?: boolean;
  recommendedSchemeIds?: string[];
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly auth = inject(AuthService);
  private readonly eligibility = inject(EligibilityService);
  private readonly lang = inject(LanguageService);
  private readonly schemeService = inject(SchemeService);

  readonly lastSource = signal<'gemini' | 'local'>('local');

  async sendMessage(
    message: string,
    history: ChatMessage[],
    attachments: ChatAttachment[] = []
  ): Promise<ChatReply> {
    const language = this.lang.currentLanguage();
    const userProfile = this.eligibility.getProfile();
    const schemesSummary = this.schemeService
      .getAllSchemes()
      .map(s => {
        const docs = s.requiredDocuments.map(d => `${d.name} (${d.nameHi})`).join(', ');
        const eligParts: string[] = [];
        if (s.eligibility.minAge) eligParts.push(`minAge ${s.eligibility.minAge}`);
        if (s.eligibility.maxAge) eligParts.push(`maxAge ${s.eligibility.maxAge}`);
        if (s.eligibility.maxAnnualIncome) eligParts.push(`maxIncome ₹${s.eligibility.maxAnnualIncome}`);
        if (s.eligibility.maxLandHectares) eligParts.push(`maxLand ${s.eligibility.maxLandHectares} ha`);
        if (s.eligibility.categories?.length) eligParts.push(`categories: ${s.eligibility.categories.join('/')}`);
        if (s.eligibility.occupations?.length) eligParts.push(`occupations: ${s.eligibility.occupations.join('/')}`);
        if (s.eligibility.states?.length) eligParts.push(`states: ${s.eligibility.states.join('/')}`);
        return `- ID: "${s.id}" | ${s.name} (${s.nameHi}) [${s.level}]
  Benefits: ${s.benefits} | Hindi: ${s.benefitsHi}
  Eligibility: ${eligParts.join(', ') || 'All farmers'}
  Documents: ${docs}
  URL: ${s.applicationUrl}${s.helplineNumber ? ` | Helpline: ${s.helplineNumber}` : ''}`;
      })
      .join('\n');

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      const user = this.auth.currentUser();
      if (user) {
        const token = await user.getIdToken();
        headers['Authorization'] = `Bearer ${token}`;
      }

      const firstUserIdx = history.findIndex(m => m.sender === 'user');
      const cleanHistory = firstUserIdx >= 0 ? history.slice(firstUserIdx).slice(-8) : [];

      const payloadAttachments = attachments
        .filter(a => Boolean(a.data))
        .map(a => ({
          name: a.name,
          mimeType: a.mimeType,
          data: a.data!,
        }));

      const baseUrl = this.resolveBackendBaseUrl();
      const res = await fetch(`${baseUrl}/chatWithSahayak`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message,
          language,
          history: cleanHistory.map(m => ({ sender: m.sender, text: m.text })),
          userProfile,
          schemesSummary,
          attachments: payloadAttachments.length ? payloadAttachments : undefined,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          reply?: string;
          profileUpdates?: Partial<UserProfile>;
          recommendedSchemeIds?: string[];
        };
        if (data.reply) {
          let profileUpdated = false;
          if (data.profileUpdates && Object.keys(data.profileUpdates).length > 0) {
            this.eligibility.updateProfile(data.profileUpdates);
            profileUpdated = true;
          }
          this.lastSource.set('gemini');
          return {
            reply: data.reply,
            source: 'gemini',
            profileUpdated,
            recommendedSchemeIds: data.recommendedSchemeIds,
          };
        }
      } else if (res.status === 401 || res.status === 413 || res.status === 429 || res.status === 400) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        if (errData.error) {
          this.lastSource.set('gemini');
          return { reply: `⚠️ ${errData.error}`, source: 'gemini' };
        }
      }
    } catch {
      // Cloud endpoint unreachable; use local fallback
    }

    await new Promise(resolve => setTimeout(resolve, 400));
    this.lastSource.set('local');
    return this.generateLocalSmartReply(message, attachments);
  }

  private resolveBackendBaseUrl(): string {
    if (environment.production && typeof window !== 'undefined') {
      if (window.location.hostname.endsWith('.run.app')) {
        return '';
      }
    }
    return (environment.functionsBaseUrl || '').replace(/\/$/, '');
  }

  private generateLocalSmartReply(userText: string, attachments: ChatAttachment[]): ChatReply {
    const langCode = this.lang.currentLanguage();
    const isIndic = langCode !== 'en';
    const isGu = langCode === 'gu';
    const q = userText.toLowerCase();
    const profile = this.eligibility.getProfile();

    if (attachments.length > 0) {
      return {
        reply: isGu
          ? '⚠️ ફાઇલ/ફોટો વાંચવા માટે Gemini AI સર્વર સાથે કનેક્શન જરૂરી છે. કૃપા કરીને ઇન્ટરનેટ તપાસો અને ફરી પ્રયાસ કરો.'
          : isIndic
            ? '⚠️ फोटो या दस्तावेज़ पढ़ने के लिए Gemini AI सर्वर से कनेक्शन ज़रूरी है। कृपया इंटरनेट जांचें और फिर से प्रयास करें।'
            : '⚠️ Connecting to the Gemini AI server is required to read uploaded pictures or files. Please check your internet connection and try again.',
        source: 'local',
      };
    }

    const matched = this.schemeService.searchSchemes(userText);
    if (matched.length > 0 && matched.length <= 5) {
      const lines = matched.map(
        s => `• **${this.lang.schemeName(s)}**: ${this.lang.schemeBenefits(s)}\n  🔗 ${s.applicationUrl}`
      );
      return {
        reply: isGu
          ? `તમારા પ્રશ્ન સંબંધિત યોજનાઓ:\n\n${lines.join('\n\n')}`
          : isIndic
            ? `आपके सवाल से संबंधित योजनाएं:\n\n${lines.join('\n\n')}`
            : `Here are the schemes matching your query:\n\n${lines.join('\n\n')}`,
        source: 'local',
        recommendedSchemeIds: matched.map(s => s.id),
      };
    }

    if (q.includes('eligib') || q.includes('पात्र') || q.includes('પાત્ર') || q.includes('qualify')) {
      if (profile) {
        const eligible = this.schemeService.getEligibleSchemes(profile).filter(r => r.eligible);
        const topSchemes = eligible.slice(0, 4).map(r => r.scheme);
        const top = topSchemes.map(s => `✅ ${this.lang.schemeName(s)}`);
        return {
          reply: isGu
            ? `તમારી પ્રોફાઇલ (${profile.name || 'ખેડૂત'}) મુજબ તમે **${eligible.length}** યોજનાઓ માટે પાત્ર છો:\n\n${top.join('\n')}`
            : isIndic
              ? `आपकी प्रोफ़ाइल (${profile.name || 'किसान'}) के आधार पर आप **${eligible.length}** योजनाओं के लिए पात्र हैं:\n\n${top.join('\n')}`
              : `Based on your saved profile (${profile.name || 'Farmer'}), you qualify for **${eligible.length}** schemes:\n\n${top.join('\n')}`,
          source: 'local',
          recommendedSchemeIds: topSchemes.map(s => s.id),
        };
      }
      return {
        reply: isGu
          ? 'તમારી સચોટ પાત્રતા તપાસવા માટે "પાત્રતા" પેજ ભરો અથવા મને તમારી ઉંમર, જિલ્લો અને જમીન વિશે જણાવો.'
          : isIndic
            ? 'आपकी सटीक पात्रता जांचने के लिए "पात्रता" पेज भरें या मुझे अपनी उम्र, जिला और भूमि के बारे में बताएं।'
            : 'To check your exact eligibility, fill in the "Eligibility" page or tell me your age, district, and land holding.',
        source: 'local',
      };
    }

    if (
      q.includes('farmer') ||
      q.includes('kisan') ||
      q.includes('किसान') ||
      q.includes('ખેડૂત') ||
      q.includes('scheme') ||
      q.includes('योजना') ||
      q.includes('યોજના')
    ) {
      const topIds = ['pm-kisan', 'pm-fasal-bima', 'kisan-credit-card', 'kisan-mitra-urja'];
      const topLines = topIds
        .map(id => this.schemeService.getSchemeById(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s))
        .map(s => `✅ ${this.lang.schemeName(s)}`);
      return {
        reply: isGu
          ? `રાજસ્થાનના ખેડૂતો માટે મુખ્ય યોજનાઓ:\n\n${topLines.join('\n')}`
          : isIndic
            ? `राजस्थान के किसानों के लिए प्रमुख योजनाएं:\n\n${topLines.join('\n')}`
            : `Top schemes for Rajasthan farmers:\n\n${topLines.join('\n')}`,
        source: 'local',
        recommendedSchemeIds: topIds,
      };
    }

    return {
      reply:
        langCode === 'gu'
          ? 'માફ કરશો, મને અત્યારે આ પ્રશ્નનો ચોક્કસ જવાબ ખબર નથી. તમે નજીકના ઈ-મિત્ર, કૃષિ વિજ્ઞાન કેન્દ્ર અથવા કિસાન કૉલ સેન્ટર (1800-180-1551) / રાજસ્થાન સંપર્ક (181) પર પૂછપરછ કરી શકો છો.'
          : langCode === 'mwr'
            ? 'माफ करजो सा, म्हाने अबार इण सवाल रो पक्को जवाब कोनी ठा है। आप नजदीकी ई-मित्र, कृषि विज्ञान केंद्र या किसान कॉल सेंटर (1800-180-1551) / हेल्पलाइन 181 पर पूछ सको हो।'
            : langCode === 'raj'
              ? 'माफ करजो सा, म्हाने इण सवाल रो सटीक जवाब अभी कोनी ठा है। आप नजदीकी ई-मित्र, कृषि केंद्र या किसान कॉल सेंटर (1800-180-1551) / राजस्थान संपर्क (181) पर जानकारी ले सको हो।'
              : langCode === 'mew'
                ? 'माफ करजो सा, म्हाने अबे अण सवाल रो पूरो जवाब कोनी ठा है। आप नजदीकी ई-मित्र या किसान कॉल सेंटर (1800-180-1551) / 181 पर पूछ सको हो।'
                : langCode === 'hdti'
                  ? 'माफ करजो, म्हाने अबार इण सवाल को पक्को जवाब कोनी पतो छे। आप नजदीकी ई-मित्र या किसान कॉल सेंटर (1800-180-1551) / 181 पर पूछ सको छो।'
                  : langCode === 'pa'
                    ? 'ਮਾਫ਼ ਕਰਨਾ, ਮੈਨੂੰ ਇਸ ਵੇਲੇ ਇਸ ਸਵਾਲ ਦਾ ਸਹੀ ਜਵਾਬ ਨਹੀਂ ਪਤਾ। ਤੁਸੀਂ ਨੇੜਲੇ ਈ-ਮਿੱਤਰ, ਕ੍ਰਿਸ਼ੀ ਵਿਗਿਆਨ ਕੇਂਦਰ ਜਾਂ ਕਿਸਾਨ ਕਾਲ ਸੈਂਟਰ (1800-180-1551) / 181 ਤੇ ਪੁੱਛ ਸਕਦੇ ਹੋ।'
                    : langCode === 'ur'
                      ? 'معذرت، مجھے اس وقت اس سوال کا درست جواب معلوم نہیں ہے۔ آپ قریبی ای-مترا، کرشی وگیان کیندر یا کسان کال سینٹر (1800-180-1551) / ہیلپ لائن 181 سے رابطہ کر سکتے ہیں۔'
                      : isIndic
                        ? 'माफ़ कीजिए, मुझे अभी इस सवाल का सटीक जवाब नहीं पता है। आप नज़दीकी ई-मित्र, कृषि विज्ञान केंद्र, या किसान कॉल सेंटर (1800-180-1551) / राजस्थान संपर्क (181) पर जानकारी ले सकते हैं।'
                        : "I'm sorry, I don't know the exact answer to that right now. You can verify it with your nearest e-Mitra, Krishi Vigyan Kendra, Kisan Call Centre (1800-180-1551), or Rajasthan Sampark Helpline (181).",
      source: 'local',
    };
  }
}
