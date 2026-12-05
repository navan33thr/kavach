import test from 'node:test';
import assert from 'node:assert/strict';
import { TtlCache } from '../server/services/cache.js';
import { createRateLimiter } from '../server/services/rateLimiter.js';
import { getHealthStatus } from '../server/services/geminiService.js';
import { formatUploadError } from '../server/services/uploadConfig.js';

test('TtlCache stores, retrieves, and evicts oldest entries at capacity', () => {
  const cache = new TtlCache({ maxEntries: 2, ttlMs: 5000 });
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1);
  cache.set('c', 3);
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('c'), 3);
});

test('createRateLimiter allows within limit and returns 429 when exceeded', () => {
  const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
  let nextCalls = 0;
  const req = { headers: {}, ip: '203.0.113.10' };
  const headers = {};
  let statusCode = 200;
  let jsonBody = null;
  const res = {
    setHeader: (k, v) => {
      headers[k] = v;
    },
    status: (code) => {
      statusCode = code;
      return res;
    },
    json: (body) => {
      jsonBody = body;
      return res;
    },
  };

  limiter(req, res, () => {
    nextCalls += 1;
  });
  limiter(req, res, () => {
    nextCalls += 1;
  });
  limiter(req, res, () => {
    nextCalls += 1;
  });

  assert.equal(nextCalls, 2);
  assert.equal(statusCode, 429);
  assert.ok(headers['Retry-After']);
  assert.match(jsonBody.error, /Rate limit exceeded/i);
});

test('getHealthStatus reports consistent shape without exposing secrets', () => {
  const status = getHealthStatus();
  assert.equal(status.status, 'ok');
  assert.equal(typeof status.geminiConfigured, 'boolean');
  assert.equal('GEMINI_API_KEY' in status, false);
});

test('formatUploadError maps file size and MIME errors cleanly', () => {
  const sizeErr = formatUploadError({ code: 'LIMIT_FILE_SIZE' });
  assert.equal(sizeErr.status, 413);
  assert.match(sizeErr.message, /10 MB/);

  const mimeErr = formatUploadError({ statusCode: 400, message: 'Unsupported audio file type' });
  assert.equal(mimeErr.status, 400);
});
