import { handleSimulatorTurn } from '../../server/services/chatAssistant.js';
import { withApiGuard } from '../_lib/guard.js';

export default withApiGuard(async function handler(req, res) {
  try {
    const result = await handleSimulatorTurn(req.body || {});
    return res.status(200).json(result || { mode: 'demo', fallbackToClient: true });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Simulator turn failed.' });
  }
}, ['POST']);
