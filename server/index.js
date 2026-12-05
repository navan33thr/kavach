import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { getHealthStatus, isGeminiConfigured } from './services/geminiService.js';
import { analyzeScamText } from './services/scamAnalyzer.js';
import { inspectUrl } from './services/linkInspector.js';
import { analyzeVoiceSample } from './services/voiceAnalyzer.js';
import { handleChatTurn, handleSimulatorTurn } from './services/chatAssistant.js';
import { createRateLimiter } from './services/rateLimiter.js';
import { createAudioUpload, formatUploadError } from './services/uploadConfig.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Security headers middleware
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
  next();
});

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const isProd = process.env.NODE_ENV === 'production';

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : isProd ? false : true,
  })
);
app.use(express.json({ limit: '2mb' }));

const apiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 60 });
app.use('/api', apiRateLimiter);

const upload = createAudioUpload();

app.get('/api/health', (_req, res) => {
  res.json(getHealthStatus());
});

app.post('/api/scan/message', async (req, res) => {
  try {
    const { text, sourceType, language } = req.body || {};
    const result = await analyzeScamText({ text, sourceType, language });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to analyse message.' });
  }
});

app.post('/api/scan/url', async (req, res) => {
  try {
    const { url } = req.body || {};
    const result = await inspectUrl(url);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to inspect URL.' });
  }
});

app.post('/api/scan/voice', (req, res) => {
  upload.single('audio')(req, res, async (uploadErr) => {
    if (uploadErr) {
      const { status, message } = formatUploadError(uploadErr);
      return res.status(status).json({ error: message });
    }
    try {
      const audioBase64 = req.file ? req.file.buffer.toString('base64') : undefined;
      const mimeType = req.file ? req.file.mimetype : undefined;
      const { transcript, durationSeconds, scenarioTitle } = req.body || {};

      const result = await analyzeVoiceSample({
        audioBase64,
        mimeType,
        transcript,
        durationSeconds,
        scenarioTitle,
      });
      return res.json(result);
    } catch (err) {
      return res.status(400).json({ error: err.message || 'Failed to analyse voice sample.' });
    }
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, language } = req.body || {};
    const result = await handleChatTurn({ message, history, language });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Chat request failed.' });
  }
});

app.post('/api/simulator/turn', async (req, res) => {
  try {
    const result = await handleSimulatorTurn(req.body || {});
    res.json(result || { mode: 'demo', fallbackToClient: true });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Simulator turn failed.' });
  }
});

const distPath = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  const status = err?.statusCode || (err?.type === 'entity.too.large' ? 413 : 500);
  res.status(status).json({ error: err?.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(
    `[KAVACH API] Running on http://localhost:${PORT} | Mode: ${
      isGeminiConfigured() ? 'LIVE GEMINI AI' : 'DEMO MODE (set GEMINI_API_KEY for live AI)'
    }`
  );
});
