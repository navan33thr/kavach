import { getHealthStatus } from '../server/services/geminiService.js';
import { withApiGuard } from './_lib/guard.js';

export default withApiGuard(function handler(_req, res) {
  return res.status(200).json(getHealthStatus());
}, ['GET']);
