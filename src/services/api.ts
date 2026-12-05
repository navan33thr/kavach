import type {
  ApiHealthStatus,
  LinkInspectionResult,
  ScamAnalysisResult,
  VoiceAnalysisResult,
} from '../types/kavach';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with HTTP ${res.status}`);
  }
  return data as T;
}

export async function fetchApiHealth(): Promise<ApiHealthStatus> {
  try {
    const data = await requestJson<Omit<ApiHealthStatus, 'reachable'>>('/api/health');
    return { ...data, reachable: true };
  } catch {
    return {
      status: 'offline',
      mode: 'demo',
      geminiConfigured: false,
      safeBrowsingConfigured: false,
      model: 'offline-fallback',
      reachable: false,
    };
  }
}

export async function scanMessageApi(payload: {
  text: string;
  sourceType: string;
  language: string;
}): Promise<ScamAnalysisResult> {
  return requestJson<ScamAnalysisResult>('/api/scan/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function inspectUrlApi(url: string): Promise<LinkInspectionResult> {
  return requestJson<LinkInspectionResult>('/api/scan/url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
}

export async function scanVoiceApi(payload: {
  audioBlob?: Blob;
  transcript?: string;
  durationSeconds?: number;
  scenarioTitle?: string;
}): Promise<VoiceAnalysisResult> {
  if (payload.audioBlob) {
    const form = new FormData();
    form.append('audio', payload.audioBlob, 'voice-sample.webm');
    if (payload.transcript) form.append('transcript', payload.transcript);
    if (payload.durationSeconds !== undefined) {
      form.append('durationSeconds', String(payload.durationSeconds));
    }
    if (payload.scenarioTitle) form.append('scenarioTitle', payload.scenarioTitle);

    return requestJson<VoiceAnalysisResult>('/api/scan/voice', {
      method: 'POST',
      body: form,
    });
  }

  return requestJson<VoiceAnalysisResult>('/api/scan/voice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transcript: payload.transcript,
      durationSeconds: payload.durationSeconds,
      scenarioTitle: payload.scenarioTitle,
    }),
  });
}

export async function sendChatApi(payload: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  language: string;
}): Promise<{
  mode: string;
  reply: string;
  demoNotice?: string;
  suggestedAction?: string | null;
  inlineAssessment?: {
    riskScore: number;
    classification: string;
    scamCategory: string;
  } | null;
}> {
  return requestJson('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function sendSimulatorTurnApi(payload: {
  scenarioId: string;
  scenarioTitle: string;
  turnNumber: number;
  userMessage: string;
  history: Array<{ sender: 'scammer' | 'user'; text: string }>;
}) {
  return requestJson<{
    mode: string;
    fallbackToClient?: boolean;
    scammerReply?: string;
    shouldFinish?: boolean;
    userDecisionQuality?: 'Safe' | 'Caution' | 'Risky';
    coachingHint?: string;
  }>('/api/simulator/turn', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
