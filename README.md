# KAVACH — Next-Generation AI Fraud Protection Ecosystem

**Tagline:** *"Think Before You Trust."*  
**Secondary Tagline:** *"Your AI-powered personal fraud bodyguard."*

## Quick Start

1. **Install dependencies:**
   ```bash
   cd C:\kavach
   npm install
   ```

2. **Configure environment (optional — runs in explicit Demo Mode without keys):**
   Copy `.env.example` to `.env` and add your server-side `GEMINI_API_KEY`:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_google_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   GOOGLE_SAFE_BROWSING_KEY=
   ```
   > **Security:** API keys are read strictly on the Express backend (`server/`) and are never exposed to the browser.

3. **Run in Development (Frontend + Backend API):**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

4. **Production Build & Start:**
   ```bash
   npm run build
   npm start
   ```

## Core Modules

- **Overview Command Centre:** Protection readiness score, live/sample threat stats, Recharts telemetry, daily cyber awareness, and 3-scenario interactive **Try Demo** launcher.
- **AI Scam Scanner:** Analyses SMS, WhatsApp chats, emails, job offers, bank alerts, and digital arrest threats across 10 fraud vectors with inline highlighted phrases, **Scam DNA** manipulation bars, Trust Verification Checklist, and One-Click Evidence Pack export.
- **Link Inspector:** SSRF-safe server-side URL inspection (blocks private/loopback/reserved IPs, disables auto-redirects, checks typosquatting/lookalike brands/shorteners, and explicitly debunks the "HTTPS = safe" myth).
- **VoiceGuard:** Microphone recording, audio upload, and 3 playable fictional voice scenarios with animated waveform, transcription, linguistic coercion detection, and honest separation from biometric deepfake detection.
- **KAVACH AI Chat:** Calm, non-judgmental companion with inline scam screening and multilingual summaries.
- **Panic Mode:** Full-focus emergency intervention with 5-step STOP/DISCONNECT/VERIFY/ALERT/REPORT workflow, India 1930 / `cybercrime.gov.in` guidance, incident notes, and evidence export.
- **Family Shield:** Trusted circle management, privacy-preserving Family Safety Score, and consent-gated simulated family alerts.
- **Scam Intelligence & Pattern Explorer:** 10 scam categories with side-by-side tactic comparison.
- **Learn & Practice Simulator:** 5 fictional interactive roleplay scenarios with debrief scorecard.
- **Security Reports & Settings:** Searchable audit log, CSV & printable PDF export, Dark/Light theme, Accessibility Mode, and live API health status.
