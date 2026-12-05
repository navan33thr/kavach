import multer from 'multer';

const ALLOWED_AUDIO_MIME_PREFIXES = ['audio/'];
const ALLOWED_EXACT_MIMES = new Set(['video/webm', 'application/ogg']);

/**
 * Shared Multer upload middleware enforcing 10 MB max size and audio MIME validation.
 */
export function createAudioUpload() {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const mime = (file?.mimetype || '').toLowerCase();
      const allowed =
        ALLOWED_AUDIO_MIME_PREFIXES.some((p) => mime.startsWith(p)) ||
        ALLOWED_EXACT_MIMES.has(mime);

      if (!allowed) {
        const err = new Error(
          `Unsupported audio file type (${mime || 'unknown'}). Please upload MP3, WAV, OGG, M4A, or WebM audio.`
        );
        err.statusCode = 400;
        return cb(err);
      }
      return cb(null, true);
    },
  });
}

/**
 * Formats Multer / upload errors into clean HTTP status codes and user messages.
 */
export function formatUploadError(err) {
  if (!err) return { status: 400, message: 'Invalid audio upload.' };
  if (err.code === 'LIMIT_FILE_SIZE') {
    return { status: 413, message: 'Audio file exceeds maximum size limit of 10 MB.' };
  }
  return {
    status: err.statusCode || 400,
    message: err.message || 'Invalid audio upload.',
  };
}
