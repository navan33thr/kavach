import { inspectUrl } from '../../server/services/linkInspector.js';
import { withApiGuard } from '../_lib/guard.js';

export default withApiGuard(async function handler(req, res) {
  try {
    const { url } = req.body || {};
    const result = await inspectUrl(url);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Failed to inspect URL.' });
  }
}, ['POST']);
