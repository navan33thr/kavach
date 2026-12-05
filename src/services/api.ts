import type {
  ApiHealthStatus,
  LinkInspectionResult,
  ScamAnalysisResult,
  VoiceAnalysisResult,
} from '../types/kavach';
import {
  fallbackChat,
  fallbackInspectUrl,
  fallbackScanMessage,
  fallbackScanVoice,
} from './clientFallback';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

class ApiHttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function isApiUnreachable(err: unknown): boolean {
  if (err instanceof ApiHttpError) {
    return err.status === 404 || err.status >= 502;
  }
  return err instanceof TypeError; // network failure / offline
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiHttpError(data.error || `Request failed with HTTP ${res.status}`, res.status);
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
  try {
    return await requestJson<ScamAnalysisResult>('/api/scan/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (isApiUnreachable(err) && payload.text.trim().length >= 4) {
      return fallbackScanMessage(payload.text, payload.sourceType);
    }
    throw err;
  }
}

export async function inspectUrlApi(url: string): Promise<LinkInspectionResult> {
  try {
    return await requestJson<LinkInspectionResult>('/api/scan/url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
  } catch (err) {
    if (isApiUnreachable(err) && url.trim()) {
      return fallbackInspectUrl(url);
    }
    throw err;
  }
}

export async function scanVoiceApi(payload: {
  audioBlob?: Blob;
  transcript?: string;
  durationSeconds?: number;
  scenarioTitle?: string;
}): Promise<VoiceAnalysisResult> {
  try {
    if (payload.audioBlob) {
      const form = new FormData();
      form.append('audio', payload.audioBlob, 'voice-sample.webm');
      if (payload.transcript) form.append('transcript', payload.transcript);
      if (payload.durationSeconds !== undefined) {
        form.append('durationSeconds', String(payload.durationSeconds));
      }
      if (payload.scenarioTitle) form.append('scenarioTitle', payload.scenarioTitle);

      return await requestJson<VoiceAnalysisResult>('/api/scan/voice', {
        method: 'POST',
        body: form,
      });
    }

    return await requestJson<VoiceAnalysisResult>('/api/scan/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: payload.transcript,
        durationSeconds: payload.durationSeconds,
        scenarioTitle: payload.scenarioTitle,
      }),
    });
  } catch (err) {
    if (isApiUnreachable(err)) {
      return fallbackScanVoice(payload);
    }
    throw err;
  }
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
  try {
    return await requestJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (isApiUnreachable(err) && payload.message.trim()) {
      return fallbackChat(payload.message);
    }
    throw err;
  }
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
