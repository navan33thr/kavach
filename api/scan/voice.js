import { analyzeVoiceSample } from '../../server/services/voiceAnalyzer.js';
import { createAudioUpload, formatUploadError } from '../../server/services/uploadConfig.js';
import { withApiGuard } from '../_lib/guard.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_JSON_BYTES = 2 * 1024 * 1024;
const upload = createAudioUpload();

function runMulter(req, res) {
  return new Promise((resolve, reject) => {
    upload.single('audio')(req, res, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

async function readJsonBody(req) {
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_JSON_BYTES) {
      const err = new Error('Request JSON payload exceeds 2 MB limit.');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default withApiGuard(async function handler(req, res) {
  try {
    const contentType = req.headers['content-type'] || '';
    let body = {};

    if (contentType.includes('multipart/form-data')) {
      try {
        await runMulter(req, res);
      } catch (uploadErr) {
        const { status, message } = formatUploadError(uploadErr);
        return res.status(status).json({ error: message });
      }
      body = req.body || {};
    } else if (req.body && typeof req.body === 'object') {
      body = req.body;
    } else {
      body = await readJsonBody(req);
    }

    const audioBase64 = req.file ? req.file.buffer.toString('base64') : undefined;
    const mimeType = req.file ? req.file.mimetype : undefined;
    const { transcript, durationSeconds, scenarioTitle } = body;

    const result = await analyzeVoiceSample({
      audioBase64,
      mimeType,
      transcript,
      durationSeconds,
      scenarioTitle,
    });
    return res.status(200).json(result);
  } catch (err) {
    return res
      .status(err?.statusCode || 400)
      .json({ error: err?.message || 'Failed to analyse voice sample.' });
  }
}, ['POST']);
