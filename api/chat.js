import { handleChatTurn } from '../server/services/chatAssistant.js';
import { withApiGuard } from './_lib/guard.js';

export default withApiGuard(async function handler(req, res) {
  try {
    const { message, history, language } = req.body || {};
    const result = await handleChatTurn({ message, history, language });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Chat request failed.' });
  }
}, ['POST']);
