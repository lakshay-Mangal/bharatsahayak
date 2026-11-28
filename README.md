# BharatSahayak (भारत सहायक) — AI Government Scheme & Farmer Benefits Assistant

**Live Web App (PWA on Google Cloud Run):** https://bharatsahayak-661545199631.us-central1.run.app

BharatSahayak is a **pan-India multilingual, voice-first, multimodal AI assistant** supporting farmers across **10 major Indian states** (Rajasthan, Gujarat, Maharashtra, Karnataka, Madhya Pradesh, Uttar Pradesh, Punjab, Tamil Nadu, Andhra Pradesh, and West Bengal). Powered by **Gemini** (Fast Single-Pass Structured Output + Multimodal Vision/PDF), **Google Cloud Neural Text-to-Speech**, **Google Cloud Run**, **Angular 21 PWA**, and **Firebase**, it bridges the last-mile gap between rural citizens and **36 verified Central & State government schemes**.

---

## Key Features

- **14 Indian Languages & Dialects (with RTL support):**
  English, Hindi (`हिन्दी`), Marwadi (`मारवाड़ी`), Rajasthani (`राजस्थानी`), Gujarati (`ગુજરાતી`), Marathi (`मराठी`), Kannada (`ಕನ್ನಡ`), Tamil (`தமிழ்`), Telugu (`తెలుగు`), Bengali (`বাংলা`), Punjabi (`ਪੰਜਾਬੀ`), Urdu (`اردو` with automatic RTL layout), Mewari (`मेवाड़ी`), and Hadoti (`हाड़ौती`). Complete UI + scheme translation coverage across all 14 languages.
- **Fast Single-Pass Multimodal Gemini Agent (`POST /chatWithSahayak`):**
  - ~2-second replies via single-pass structured JSON (`reply`, `profileUpdates`, `recommendedSchemeIds`) powered by `gemini-3.5-flash-lite` with automatic fallback to `gemini-3.6-flash`.
  - Auto-extracts name, state, district, category, land holding, crops, and income from conversation or uploaded documents—prefilling the 10-state Eligibility Wizard and attaching clickable **Roadmap** & **Apply** cards.
  - Broad farmer-friendly guardrails answer practical farming, crop-care, soil, and Indian land-record questions (*Jamabandi, 7/12 Satbara, 8-A, RTC/Pahani, Patta/Chitta, Parcha*), while honestly saying *"I don't know"* for live/unverified facts.
- **Picture & Document Upload (Camera / Drag-and-Drop / Paste):**
  Upload up to 3 photos (`JPG`, `PNG`, `WebP`) or files (`PDF`, `TXT`) per message with client-side rural-bandwidth image compression, PII masking, and metadata-only Firestore persistence.
- **AI Document Readiness Scanner (`POST /verifyDocument`):**
  Verifies legibility & completeness directly inside the **Application Roadmap** and auto-checks off matching items before citizens travel to a local kiosk.
- **Google Cloud Neural Voice (`POST /speak`) + Voice Input (STT):**
  Studio-quality Indian Neural2/Wavenet voices (`hi-IN`, `gu-IN`, `mr-IN`, `kn-IN`, `ta-IN`, `te-IN`, `bn-IN`, `pa-IN`, `en-IN`) via Google Cloud Text-to-Speech with seamless offline browser speech fallback.
- **36 Verified Central & State Schemes across 10 Major States:**
  8 All-India Central schemes (PM-KISAN, PMFBY, KCC, PM Krishi Sinchai, Soil Health Card, eNAM, PM-KUSUM Solar Pump, PMAY-G) + 28 state flagship schemes across Rajasthan, Gujarat (iKhedut, Mukhyamantri Kisan Sahay), Maharashtra (Namo Shetkari, MahaDBT), Karnataka (Krishi Bhagya, Yashasvini), Madhya Pradesh (Kisan Kalyan, e-Krishi Yantra), Uttar Pradesh (Krishi Yantra/Solar, Krishak Durghatna Kalyan), Punjab (CRM Machinery, Free Tubewell Power), Tamil Nadu (Free Farm Power/Micro-Irrigation, KAVIADP), Andhra Pradesh (Annadata Sukhibhava, Zero-Interest Loan/Insurance), and West Bengal (Krishak Bandhu, Bangla Shasya Bima).
- **My Farmer Hub (`/tracker`):**
  Persistent Application Tracker (localStorage + Firestore), Kharif/Rabi seasonal deadline calendar, 10-state citizen kiosk & KVK locator (*e-Mitra, iKhedut, Aaple Sarkar, Gram One, MP Online, Jan Seva Kendra, Sewa Kendra, e-Sevai, RBK, BSK*) with Google Maps directions, state & national one-tap helplines, **Printable PDF Export**, and **One-Tap WhatsApp Share**.
- **Twilio WhatsApp & SMS Bot Webhook (`POST /whatsappWebhook`):**
  Production TwiML webhook connecting the same multimodal Gemini agent to WhatsApp/SMS.

---

## Architecture

```mermaid
flowchart LR
  User["Citizen / Farmer\n(PWA Mobile/Web or WhatsApp)"] --> CR["Google Cloud Run\n(Unified Node 22 Container)"]
  CR --> Static["Angular 21 PWA\n(9 Languages, Offline SW, Voice)"]
  CR --> API["API Endpoints\n/chatWithSahayak, /speak,\n/verifyDocument, /whatsappWebhook"]
  API --> Gemini["Gemini 3.6 Flash / 3.5 Flash Lite\n(Multimodal Vision + Tool Calling)"]
  API --> TTS["Google Cloud Text-to-Speech\n(Neural2 / Wavenet Voices)"]
  Static --> Firebase["Firebase Auth & Cloud Firestore\n(Profiles, Chat History, App Tracker)"]
  API -. "Verify ID Token" .-> Firebase
```

---

## Tech Stack

- **Frontend:** Angular 21 (Standalone Components, Signals, `@angular/pwa` Service Worker), TypeScript, SCSS
- **Backend & Hosting:** Google Cloud Run (multi-stage Docker on `node:22-slim`), Node.js HTTP server + Firebase Functions v2 compatible handlers
- **AI & Voice:** `@google/genai` (Gemini 3.6 Flash with fallback to Gemini 3.5 Flash Lite), Google Cloud Text-to-Speech API, Web Speech API
- **Auth & Data:** Firebase Authentication (Email/Password, Google, Anonymous Guest), Cloud Firestore with per-user security rules (`firestore.rules`)

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 22+
- A Gemini API Key (Google AI Studio) or Google Cloud ADC

### 1. Configure Backend Environment
```bash
cd functions
cp .env.example .env
# Add GEMINI_API_KEY=<your_key> inside functions/.env
npm install
npm run build
```

### 2. Run Frontend & Unit Tests
```bash
# From repository root
npm install
npm test          # Runs all 7 dataset, eligibility, 9-language & centers tests
npm start         # Launches Angular dev server at http://localhost:4200
```

### 3. Deploy Full-Stack to Google Cloud Run
```bash
gcloud run deploy bharatsahayak \
  --source . \
  --region us-central1 \
  --port 8080 \
  --memory 512Mi \
  --allow-unauthenticated \
  --set-env-vars "FIREBASE_PROJECT_ID=bharat-sahayak-171f3,GOOGLE_CLOUD_LOCATION=us-central1,GEMINI_API_KEY=YOUR_KEY"
```

---

## Security & Privacy Highlights
- Gemini API keys never reach the client bundle; all AI/TTS calls route through authenticated backend endpoints.
- Every `/chatWithSahayak`, `/speak`, and `/verifyDocument` call validates Firebase Auth Bearer ID tokens and enforces per-user rate limits, input caps, MIME allowlists, and 4 MB file size limits.
- Uploaded Aadhaar/Khatauni images and PDFs are analyzed transiently in memory and **never persisted** to Firestore; sensitive ID digits are masked in responses.

## License
MIT — see [LICENSE](./LICENSE).
