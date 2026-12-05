import { inspectUrl } from '../../server/services/linkInspector.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { url } = req.body || {};
    const result = await inspectUrl(url);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Failed to inspect URL.' });
  }
}
