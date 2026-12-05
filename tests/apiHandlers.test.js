import test from 'node:test';
import assert from 'node:assert/strict';
import healthHandler from '../api/health.js';
import messageHandler from '../api/scan/message.js';
import urlHandler from '../api/scan/url.js';
import chatHandler from '../api/chat.js';

function createMockRes() {
  const headers = {};
  let statusCode = 200;
  let body = null;
  let ended = false;
  const res = {
    headersSent: false,
    setHeader: (k, v) => {
      headers[k.toLowerCase()] = v;
    },
    status: (code) => {
      statusCode = code;
      return res;
    },
    json: (payload) => {
      body = payload;
      res.headersSent = true;
      return res;
    },
    end: () => {
      ended = true;
      res.headersSent = true;
      return res;
    },
  };
  return {
    res,
    getResult: () => ({ statusCode, body, headers, ended }),
  };
}

test('GET /api/health returns security headers and ok status', async () => {
  const { res, getResult } = createMockRes();
  await healthHandler({ method: 'GET', headers: {}, ip: '198.51.100.1' }, res);
  const out = getResult();

  assert.equal(out.statusCode, 200);
  assert.equal(out.body.status, 'ok');
  assert.equal(out.headers['x-content-type-options'], 'nosniff');
  assert.equal(out.headers['x-frame-options'], 'DENY');
});

test('POST /api/health rejects unsupported HTTP method with 405', async () => {
  const { res, getResult } = createMockRes();
  await healthHandler({ method: 'POST', headers: {}, ip: '198.51.100.2' }, res);
  assert.equal(getResult().statusCode, 405);
});

test('OPTIONS preflight sets CORS headers only for allowed CORS_ORIGIN', async () => {
  const prevOrigin = process.env.CORS_ORIGIN;
  process.env.CORS_ORIGIN = 'https://kavach01.vercel.app';
  try {
    const { res, getResult } = createMockRes();
    await healthHandler(
      {
        method: 'OPTIONS',
        headers: { origin: 'https://kavach01.vercel.app' },
        ip: '198.51.100.3',
      },
      res
    );
    const out = getResult();
    assert.equal(out.statusCode, 204);
    assert.equal(out.headers['access-control-allow-origin'], 'https://kavach01.vercel.app');
  } finally {
    if (prevOrigin === undefined) delete process.env.CORS_ORIGIN;
    else process.env.CORS_ORIGIN = prevOrigin;
  }
});

test('POST /api/scan/message, /api/scan/url, and /api/chat handlers return 200', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const msgMock = createMockRes();
    await messageHandler(
      {
        method: 'POST',
        headers: {},
        ip: '198.51.100.4',
        body: { text: 'Urgent CBI arrest warrant! Transfer ₹50,000 now.', sourceType: 'digital_arrest' },
      },
      msgMock.res
    );
    assert.equal(msgMock.getResult().statusCode, 200);
    assert.ok(msgMock.getResult().body.riskScore >= 75);

    const urlMock = createMockRes();
    await urlHandler(
      {
        method: 'POST',
        headers: {},
        ip: '198.51.100.5',
        body: { url: 'http://127.0.0.1:8080/admin' },
      },
      urlMock.res
    );
    assert.equal(urlMock.getResult().statusCode, 200);
    assert.equal(urlMock.getResult().body.domainInfo.ssrfBlocked, true);

    const chatMock = createMockRes();
    await chatHandler(
      {
        method: 'POST',
        headers: {},
        ip: '198.51.100.6',
        body: { message: 'Someone is threatening me on call, what do I do?' },
      },
      chatMock.res
    );
    assert.equal(chatMock.getResult().statusCode, 200);
    assert.equal(chatMock.getResult().body.suggestedAction, 'panic_mode');
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});
