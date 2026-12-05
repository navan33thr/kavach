import test from 'node:test';
import assert from 'node:assert/strict';
import { handleChatTurn } from '../server/services/chatAssistant.js';

test('provides calm non-shaming guidance and panic handoff for arrest threats', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const res = await handleChatTurn({
      message: 'Someone claiming to be CBI is threatening to arrest me on video call, I am scared!',
      history: [],
      language: 'en',
    });

    assert.equal(res.mode, 'demo');
    assert.equal(res.suggestedAction, 'panic_mode');
    assert.match(res.reply, /1930/);
    assert.match(res.reply, /cybercrime\.gov\.in/i);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('runs inline assessment when user pastes suspicious message in chat', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const res = await handleChatTurn({
      message:
        'URGENT: Your bank KYC is blocked today. Update immediately at https://fake-bank.xyz or share OTP to avoid penalty!',
      history: [],
      language: 'en',
    });

    assert.ok(res.inlineAssessment);
    assert.ok(res.inlineAssessment.riskScore >= 55);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('rejects empty chat messages', async () => {
  await assert.rejects(() => handleChatTurn({ message: '   ' }), /cannot be empty/i);
});
