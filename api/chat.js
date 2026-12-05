import { handleChatTurn } from '../server/services/chatAssistant.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, history, language } = req.body || {};
    const result = await handleChatTurn({ message, history, language });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Chat request failed.' });
  }
}
