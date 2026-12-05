import { callGemini, isGeminiConfigured } from './geminiService.js';
import { analyzeScamText } from './scamAnalyzer.js';

const VOICE_SYSTEM_PROMPT = `You are KAVACH VoiceGuard, a fraud-prevention audio and linguistic analyst.

Analyze the provided voice audio (and/or transcript) carefully.
CRITICAL HONESTY RULES:
1. Clearly distinguish LINGUISTIC SCAM INDICATORS (urgency, impersonation, intimidation, secrecy, OTP/money demand) from SYNTHETIC VOICE / DEEPFAKE DETECTION.
2. You do NOT have a dedicated forensic biometric voice-cloning detector unless raw acoustic artifacts are unmistakably synthetic—therefore NEVER claim to identify a cloned or AI-generated voice with certainty from transcription or simple speech alone.
3. Explain limitations transparently.

Return ONLY valid JSON:
{
  "transcript": "<accurate transcription of the audio>",
  "riskScore": <integer 0-100>,
  "classification": "<Safe | Suspicious | High Risk | Critical>",
  "linguisticSummary": "<2-3 sentences on speech tactics, urgency, and intimidation>",
  "suspiciousStatements": [
    { "quote": "<exact phrase>", "concern": "<why risky>" }
  ],
  "manipulationIndicators": [
    { "indicator": "<e.g. Urgency | Intimidation | Secrecy | Authority Claim>", "level": "<Low | Medium | High | Critical>", "detail": "<explanation>" }
  ],
  "syntheticVoiceAssessment": {
    "biometricDetectorAvailable": false,
    "status": "<Inconclusive — No Biometric Deepfake Classifier | Acoustic Anomaly Noted (Unverified)>",
    "note": "<clear explanation that linguistic scam cues do not prove synthetic cloning, and vice versa>"
  },
  "recommendedNextSteps": ["<step 1>", "<step 2>"],
  "limitations": "<clear statement of what this analysis can and cannot prove>"
}`;

export async function analyzeVoiceSample({
  audioBase64,
  mimeType,
  transcript,
  durationSeconds,
  scenarioTitle,
}) {
  const cleanTranscript = typeof transcript === 'string' ? transcript.trim() : '';

  // Path 1: Real audio + Gemini multimodal available
  if (audioBase64 && mimeType && isGeminiConfigured()) {
    try {
      const result = await callGemini({
        systemPrompt: VOICE_SYSTEM_PROMPT,
        parts: [
          {
            inlineData: {
              mimeType,
              data: audioBase64,
            },
          },
          {
            text: `Audio duration: ${durationSeconds || 'unknown'} seconds. ${
              cleanTranscript ? `User-supplied transcript hint: ${cleanTranscript}` : 'Please transcribe and analyze the spoken content.'
            }`,
          },
        ],
        expectJson: true,
        temperature: 0.2,
        timeoutMs: 30000,
      });

      return {
        mode: 'live_ai',
        durationSeconds: Number(durationSeconds) || 0,
        transcript: result.transcript || cleanTranscript || '[Audio transcribed by Gemini]',
        riskScore: Math.max(0, Math.min(100, Math.round(Number(result.riskScore) || 50))),
        classification: result.classification || 'Suspicious',
        linguisticSummary: result.linguisticSummary || '',
        suspiciousStatements: Array.isArray(result.suspiciousStatements) ? result.suspiciousStatements : [],
        manipulationIndicators: Array.isArray(result.manipulationIndicators) ? result.manipulationIndicators : [],
        syntheticVoiceAssessment: {
          biometricDetectorAvailable: false,
          status:
            result.syntheticVoiceAssessment?.status ||
            'Linguistic Analysis Only (No Dedicated Deepfake Classifier)',
          note:
            result.syntheticVoiceAssessment?.note ||
            'Gemini analysed speech transcription and vocal delivery cues, but cannot definitively certify whether a voice is AI-cloned without a dedicated biometric anti-spoofing model.',
        },
        recommendedNextSteps: Array.isArray(result.recommendedNextSteps) ? result.recommendedNextSteps : [],
        limitations:
          result.limitations ||
          'Transcript-based and multimodal LLM analysis cannot replace forensic biometric voice-cloning detection.',
      };
    } catch (err) {
      // Fall through cleanly if Gemini audio fails
      if (!cleanTranscript) {
        return {
          mode: 'demo',
          demoNotice: `Audio AI unavailable (${err.message}). No spoken transcript was available for fallback linguistic analysis.`,
          durationSeconds: Number(durationSeconds) || 0,
          transcript: '',
          riskScore: 40,
          classification: 'Suspicious',
          linguisticSummary:
            'Audio could not be transcribed because live Gemini multimodal analysis failed and no browser transcript was captured.',
          suspiciousStatements: [],
          manipulationIndicators: [],
          syntheticVoiceAssessment: {
            biometricDetectorAvailable: false,
            status: 'Not Analysed (No Biometric Model Active)',
            note: 'Cannot assess synthetic voice cloning offline without a dedicated audio deepfake model.',
          },
          recommendedNextSteps: [
            'If this was an urgent call asking for money or secrecy, hang up immediately.',
            'Call the person or organization back on their known saved phone number.',
          ],
          limitations: 'No transcription could be extracted in offline mode for raw uploaded audio.',
        };
      }
    }
  }

  // Path 2: Transcript-based analysis (via Gemini text or Demo Mode heuristic)
  if (!cleanTranscript) {
    throw new Error(
      'No transcript or live audio AI available. Record using a browser that supports speech transcription, paste the spoken transcript, or configure GEMINI_API_KEY.'
    );
  }

  const textAnalysis = await analyzeScamText({
    text: cleanTranscript,
    sourceType: 'voice_transcript',
    language: 'en',
  });

  return {
    mode: textAnalysis.mode,
    demoNotice: textAnalysis.demoNotice,
    durationSeconds: Number(durationSeconds) || Math.max(8, Math.round(cleanTranscript.split(/\s+/).length / 2.2)),
    scenarioTitle: scenarioTitle || undefined,
    transcript: cleanTranscript,
    riskScore: textAnalysis.riskScore,
    classification: textAnalysis.classification,
    linguisticSummary: textAnalysis.summary,
    suspiciousStatements: (textAnalysis.suspiciousPhrases || []).map((p) => ({
      quote: p.phrase,
      concern: p.reason,
    })),
    manipulationIndicators: (textAnalysis.indicators || []).map((ind) => ({
      indicator: ind.name,
      level: ind.severity,
      detail: ind.explanation,
    })),
    syntheticVoiceAssessment: {
      biometricDetectorAvailable: false,
      status: 'Inconclusive — Linguistic Indicators Only',
      note:
        'No dedicated biometric voice-cloning / anti-spoofing model is configured. High scam risk here reflects manipulative speech patterns (such as urgency, secrecy, or money demands), NOT proof of AI voice synthesis. Always verify the caller via a separate trusted number.',
    },
    recommendedNextSteps: textAnalysis.recommendedActions,
    limitations:
      'VoiceGuard cannot confirm or rule out AI voice cloning from a text transcript alone. Treat urgent money or secrecy requests with extreme caution regardless of whether the voice sounds familiar.',
  };
}
