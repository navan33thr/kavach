import { handleSimulatorTurn } from '../../server/services/chatAssistant.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await handleSimulatorTurn(req.body || {});
    return res.status(200).json(result || { mode: 'demo', fallbackToClient: true });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Simulator turn failed.' });
  }
}
