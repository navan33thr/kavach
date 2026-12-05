# KAVACH — Next-Generation AI Fraud Protection Ecosystem

**Tagline:** *"Think Before You Trust."*  
**Secondary Tagline:** *"Your AI-powered personal fraud bodyguard."*

## Quick Start

1. **Install dependencies (Node.js 20+ required):**
   ```bash
   cd kavach
   npm install
   ```

2. **Configure environment (optional — runs in explicit Demo Mode without keys):**
   Copy `.env.example` to `.env` and add your server-side `GEMINI_API_KEY`:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_google_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   GOOGLE_SAFE_BROWSING_KEY=
   CORS_ORIGIN=
   ```
   > **Security:** API keys are read strictly on the backend (`server/` and `api/`) and are never exposed to the browser.

3. **Run in Development (Frontend + Backend API):**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

4. **Automated Tests & Production Build:**
   ```bash
   npm test
   npm run build
   npm start
   ```

## Security & Performance Architecture

- **Automated Test Suite (`tests/`):** Covers scam text vector detection, SSRF guard (`localhost`, loopback, RFC1918, bracketed IPv6, IPv4-mapped IPv6, and DNS-rebinding-pinned probes), lookalike domain scoring, VoiceGuard deepfake honesty limits, KAVACH AI chat guidance, TTL caching, upload validation, and API rate limiting using Node's native `node:test` runner (`npm test`) plus GitHub Actions CI (`.github/workflows/ci.yml`).
- **SSRF-Safe Link Inspector:** Validates URL schemes (`http`/`https`), rejects embedded credentials, resolves DNS and blocks private/reserved/mapped IPv6 IPs before pinning the validated IP for HTTP `HEAD` probing (preventing DNS rebinding), disables automatic redirects, and explicitly notes HTTPS never proves legitimacy.
- **API Hardening & Efficiency:** Applies security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), per-IP rate limiting, 10 MB audio MIME validation (`multer` 2.x), `CORS_ORIGIN` checks across both Express (`server/`) and Vercel serverless functions (`api/`), bounded TTL caching (`TtlCache`), route-level `React.lazy` splitting, and transparent browser Demo Fallback when `/api/*` is unreachable.

## Core Modules

- **Overview Command Centre:** Protection readiness score, live/sample threat stats, Recharts telemetry, daily cyber awareness, and 3-scenario interactive **Try Demo** launcher.
- **AI Scam Scanner:** Analyses SMS, WhatsApp chats, emails, job offers, bank alerts, and digital arrest threats (10 fraud vectors in Gemini AI; 7 grouped vectors in Demo Mode) with inline highlighted phrases, **Scam DNA** manipulation bars, Trust Verification Checklist, and One-Click Evidence Pack export.
- **Link Inspector:** SSRF-safe server-side URL inspection and visual domain anatomy panel.
- **VoiceGuard:** Microphone recording, audio upload, and 3 playable fictional voice scenarios with animated waveform visualization, Gemini multimodal or browser speech transcription, linguistic coercion detection, and honest separation from biometric deepfake detection.
- **KAVACH AI Chat:** Calm, non-judgmental companion with inline scam screening and live Gemini multilingual summaries (English playbook in Demo Mode).
- **Panic Mode:** Full-focus emergency intervention with 5-step STOP/DISCONNECT/VERIFY/ALERT/REPORT workflow, India 1930 / `cybercrime.gov.in` guidance, incident notes, and evidence export.
- **Family Shield:** Trusted circle management, privacy-preserving Family Safety Score, and consent-gated simulated family alerts.
- **Scam Intelligence & Pattern Explorer:** 10 scam categories with side-by-side tactic comparison.
- **Learn & Practice Simulator:** 5 fictional interactive roleplay scenarios with debrief scorecard.
- **Security Reports & Settings:** Searchable audit log, CSV export and browser Print-to-PDF report, Dark/Light theme, Accessibility Mode, and live API health status.
