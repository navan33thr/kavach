import { analyzeScamText } from '../../server/services/scamAnalyzer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { text, sourceType, language } = req.body || {};
    const result = await analyzeScamText({ text, sourceType, language });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Failed to analyse message.' });
  }
}
