import { analyzeScamText } from '../../server/services/scamAnalyzer.js';
import { withApiGuard } from '../_lib/guard.js';

export default withApiGuard(async function handler(req, res) {
  try {
    const { text, sourceType, language } = req.body || {};
    const result = await analyzeScamText({ text, sourceType, language });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Failed to analyse message.' });
  }
}, ['POST']);
