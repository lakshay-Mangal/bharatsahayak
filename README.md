# BharatSahayak (भारत सहायक) — AI Government Scheme & Farmer Benefits Assistant

**Live Web App (PWA on Google Cloud Run):** https://bharatsahayak-661545199631.us-central1.run.app

BharatSahayak is a **multilingual, voice-first, multimodal AI assistant** built for Rajasthan's farmers and rural citizens. Powered by **Gemini** (Tool Calling + Multimodal Vision/PDF), **Google Cloud Neural Text-to-Speech**, **Google Cloud Run**, **Angular 21 PWA**, and **Firebase**, it bridges the last-mile gap between rural citizens and 18 verified Central & Rajasthan government welfare schemes.

---

## Key Features

- **9 Regional Languages & Dialects (with RTL support):**
  English, Hindi (`हिन्दी`), Marwadi (`मारवाड़ी`), Rajasthani (`राजस्थानी`), Gujarati (`ગુજરાતી`), Mewari (`मेवाड़ी`), Hadoti (`हाड़ौती`), Punjabi (`ਪੰਜਾਬੀ`), and Urdu (`اردو` with automatic RTL layout). Gemini automatically detects and responds in the citizen's language or dialect—including Romanized Hinglish/Marwadi/Gujarati.
- **Gemini Multimodal Tool-Calling Agent (`POST /chatWithSahayak`):**
  - Calls `updateFarmerProfile` to extract name, district, category, land holding (auto-converting acres/bighas to hectares), crops, and income from natural conversation or uploaded documents—automatically prefilling the Eligibility Wizard.
  - Calls `recommendSchemes` to render clickable **Roadmap** & **Apply** cards directly inside chat.
  - Broad farmer-friendly guardrails answer practical farming, crop-care, soil, and land-record questions, while honestly saying *"I don't know"* for live/unverified facts (never hallucinating fake schemes or repeating the welcome greeting).
- **Picture & Document Upload (Camera / Drag-and-Drop / Paste):**
  Upload up to 3 photos (`JPG`, `PNG`, `WebP`) or files (`PDF`, `TXT`) per message—such as Jamabandi/Khatauni land records, certificates, or crop damage photos—with client-side rural-bandwidth image compression, privacy-preserving PII masking, and metadata-only Firestore persistence (raw document blobs are never saved).
- **AI Document Readiness Scanner (`POST /verifyDocument`):**
  Right inside the interactive **Application Roadmap**, citizens upload a photo/PDF of their documents; Gemini verifies legibility & completeness, auto-checks off matching items on the checklist, and flags issues before they travel to an e-Mitra kiosk.
- **Google Cloud Neural Voice (`POST /speak`) + Voice Input (STT):**
  Studio-quality Indian Neural2/Wavenet voices (`hi-IN-Neural2-A`, `gu-IN-Wavenet-A`, `pa-IN-Wavenet-A`, `en-IN-Neural2-A`) via Google Cloud Text-to-Speech with seamless offline browser speech fallback.
- **18 Verified Central & Rajasthan Schemes:**
  Includes PM-KISAN, PM Fasal Bima Yojana, Kisan Credit Card, PM Krishi Sinchai, Soil Health Card, PM-KUSUM Solar Pump, Mukhyamantri Ayushman Arogya (Chiranjeevi ₹25L Health), PMAY-Gramin, Mukhyamantri Krishak Sathi, Vishwakarma Kamgar Kalyan, Free Boring/Tubewell, Agricultural Equipment Subsidy, Tanka Nirman, Kisan Mitra Urja, eNAM, Social Security Pension, Lado Protsahan, and Jan Aadhaar.
- **My Farmer Hub (`/tracker`):**
  Firestore-synced Application Tracker (*Interested → Documents Ready → Applied → Approved* with e-Mitra receipt numbers), Kharif/Rabi seasonal deadline calendar, 16-district Rajasthan e-Mitra & Krishi Vigyan Kendra (KVK) locator with Google Maps directions, one-tap helpline dialers (`181`, `155261`, `18001801551`, `14447`), **Printable PDF Export**, and **One-Tap WhatsApp Share**.
- **Twilio WhatsApp & SMS Bot Webhook (`POST /whatsappWebhook`):**
  Production TwiML webhook connecting the same multimodal Gemini agent to WhatsApp/SMS for citizens on basic smartphones.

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
