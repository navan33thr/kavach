import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeVoiceSample } from '../server/services/voiceAnalyzer.js';

test('analyses urgent family emergency transcript and clearly separates deepfake detection', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const result = await analyzeVoiceSample({
      transcript:
        'Mom please listen, my phone broke! I had an accident and need ₹35,000 advance right now via UPI. Do not tell dad!',
      durationSeconds: 18,
      scenarioTitle: 'Emergency Call Test',
    });

    assert.ok(result.riskScore >= 55);
    assert.equal(result.syntheticVoiceAssessment.biometricDetectorAvailable, false);
    assert.match(result.limitations, /cannot confirm or rule out AI voice cloning/i);
    assert.ok(result.recommendedNextSteps.length >= 2);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('throws clear error when both audio and transcript are missing', async () => {
  await assert.rejects(
    () => analyzeVoiceSample({ transcript: '', durationSeconds: 0 }),
    /No transcript or live audio AI available/i
  );
});
