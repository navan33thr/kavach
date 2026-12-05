import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeScamText } from '../server/services/scamAnalyzer.js';

test('detects Digital Arrest scam with critical risk and exact phrases', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const result = await analyzeScamText({
      text: 'URGENT NOTICE FROM MUMBAI CYBER CRIME & CBI: Arrest warrant issued. Stay on Skype video call, do not tell family, and transfer ₹48,500 within 45 minutes.',
      sourceType: 'digital_arrest',
      language: 'en',
    });

    assert.equal(result.mode, 'demo');
    assert.equal(result.classification, 'Critical');
    assert.ok(result.riskScore >= 80);
    assert.ok(result.indicators.length >= 3);
    assert.ok(result.suspiciousPhrases.length >= 2);
    assert.ok(result.manipulationTactics.some((t) => t.tactic === 'Authority' && t.score >= 80));
    assert.ok(result.recommendedActions.length >= 2);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('detects Fake Bank KYC & OTP phishing', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const result = await analyzeScamText({
      text: 'Dear Customer, your SBI account will be blocked today. Update KYC at https://sbi-kyc-update-verify.xyz/pan-otp or share your 6-digit OTP immediately.',
      sourceType: 'bank_notification',
      language: 'hi',
    });

    assert.ok(result.riskScore >= 55);
    assert.ok(['High Risk', 'Critical'].includes(result.classification));
    assert.ok(result.localizedExplanation.length > 10);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('never blindly labels unverified benign-looking message as Safe', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const result = await analyzeScamText({
      text: 'Hi Maa, reached Pune safely! Will call you after dinner around 8:30 PM.',
      sourceType: 'whatsapp',
      language: 'en',
    });

    assert.equal(result.classification, 'Suspicious');
    assert.ok(result.limitations.length > 10);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('rejects empty or overly short messages', async () => {
  await assert.rejects(
    () => analyzeScamText({ text: 'hi' }),
    /at least 4 characters/i
  );
});
