import { getGeminiModel, isGeminiConfigured } from '../server/services/geminiService.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiConfigured = isGeminiConfigured();
  const safeBrowsingConfigured = Boolean(process.env.GOOGLE_SAFE_BROWSING_KEY?.trim());

  return res.status(200).json({
    status: 'ok',
    service: 'KAVACH Fraud Protection API',
    mode: geminiConfigured ? 'live_ai' : 'demo',
    geminiConfigured,
    safeBrowsingConfigured,
    model: getGeminiModel(),
    timestamp: new Date().toISOString(),
  });
}
