const DEFAULT_MODEL = 'gemini-2.5-flash';

/**
 * Returns true if a non-empty server-side Gemini API key is configured.
 */
export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

/**
 * Returns the active Gemini model name from environment or default.
 */
export function getGeminiModel() {
  return (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
}

/**
 * Shared health status payload for Express and Vercel serverless /api/health.
 */
export function getHealthStatus() {
  const geminiConfigured = isGeminiConfigured();
  const safeBrowsingConfigured = Boolean(process.env.GOOGLE_SAFE_BROWSING_KEY?.trim());
  return {
    status: 'ok',
    service: 'KAVACH Fraud Protection API',
    mode: geminiConfigured ? 'live_ai' : 'demo',
    geminiConfigured,
    safeBrowsingConfigured,
    model: getGeminiModel(),
    timestamp: new Date().toISOString(),
  };
}

function stripCodeFences(raw) {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

/**
 * Calls the Google Gemini generateContent REST endpoint with timeout and optional JSON parsing.
 */
export async function callGemini({
  systemPrompt,
  parts,
  expectJson = true,
  temperature = 0.2,
  timeoutMs = 25000,
}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const model = getGeminiModel();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const body = {
      systemInstruction: systemPrompt
        ? { parts: [{ text: systemPrompt }] }
        : undefined,
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature,
        ...(expectJson ? { responseMimeType: 'application/json' } : {}),
      },
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Gemini API HTTP ${response.status}: ${errorText.slice(0, 240)}`);
    }

    const data = await response.json();
    const candidateText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    if (!candidateText) {
      throw new Error('Gemini API returned an empty response');
    }

    if (!expectJson) {
      return candidateText;
    }

    const cleaned = stripCodeFences(candidateText);
    return JSON.parse(cleaned);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error(`Gemini API request timed out after ${timeoutMs}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
