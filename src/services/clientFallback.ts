import type {
  LinkInspectionResult,
  RiskClassification,
  ScamAnalysisResult,
  VoiceAnalysisResult,
} from '../types/kavach';

const OFFLINE_NOTICE =
  'OFFLINE DEMO FALLBACK: Backend API is unreachable. Showing browser-side Demo analysis; start the backend or deploy full-stack for live Gemini AI & server-side DNS checks.';

export function fallbackScanMessage(
  text: string,
  sourceType = 'message'
): ScamAnalysisResult {
  const clean = text.trim();
  const lower = clean.toLowerCase();
  const indicators: ScamAnalysisResult['indicators'] = [];
  const suspiciousPhrases: ScamAnalysisResult['suspiciousPhrases'] = [];
  let score = 14;

  const tactics = {
    Authority: 10,
    Urgency: 10,
    Fear: 10,
    Greed: 6,
    Secrecy: 6,
    'Credential Harvest': 8,
  };

  if (/(cbi|police|trai|customs|arrest|warrant|digital arrest|aadhaar)/i.test(lower)) {
    score += 36;
    tactics.Authority = 90;
    tactics.Fear = 86;
    indicators.push({
      name: 'Authority & Law Enforcement Impersonation',
      severity: 'Critical',
      explanation: 'Claims police, CBI, TRAI, customs, or arrest warrant pressure.',
    });
    const m = clean.match(/(?:cbi|police|trai|arrest\s*warrant|digital\s*arrest)[^.!?\n]{0,40}/i);
    if (m?.[0]) {
      suspiciousPhrases.push({
        phrase: m[0],
        reason: 'Real authorities never conduct video interrogations or demand settlements.',
        category: 'Authority Impersonation',
      });
    }
  }

  if (/(within\s*\d+|urgent|immediately|blocked|suspended|last warning)/i.test(lower)) {
    score += 22;
    tactics.Urgency = 84;
    indicators.push({
      name: 'Artificial Urgency',
      severity: 'High',
      explanation: 'Forces rushed action before you can verify independently.',
    });
  }

  if (/(otp|kyc|pan|cvv|pin|anydesk|teamviewer|apk)/i.test(lower)) {
    score += 24;
    tactics['Credential Harvest'] = 88;
    indicators.push({
      name: 'Credential / KYC / Remote-Access Request',
      severity: 'High',
      explanation: 'References OTP, KYC, or remote-access software used for account takeover.',
    });
  }

  if (/(transfer|upi|pay|deposit|fee|₹|inr)/i.test(lower)) {
    score += 22;
    indicators.push({
      name: 'Suspicious Payment Demand',
      severity: 'High',
      explanation: 'Requests direct funds or verification deposits.',
    });
  }

  if (/(do not tell|don't tell|stay on|confidential)/i.test(lower)) {
    score += 18;
    tactics.Secrecy = 92;
    indicators.push({
      name: 'Isolation & Secrecy Tactics',
      severity: 'Critical',
      explanation: 'Instructs secrecy to prevent family intervention.',
    });
  }

  if (/(telegram|daily|part[\s-]*time|guaranteed|lottery|prize)/i.test(lower)) {
    score += 20;
    tactics.Greed = 82;
    indicators.push({
      name: 'Unrealistic Job / Investment Lure',
      severity: 'High',
      explanation: 'Promises easy payouts or guaranteed returns.',
    });
  }

  if (indicators.length === 0) {
    score = 20;
    indicators.push({
      name: 'Unverified External Message (Offline Demo)',
      severity: 'Low',
      explanation: 'No overt keywords matched offline, but independent verification is still advised.',
    });
  }

  score = Math.min(97, Math.max(12, score));
  const classification: RiskClassification =
    score >= 80 ? 'Critical' : score >= 55 ? 'High Risk' : 'Suspicious';

  return {
    mode: 'demo',
    demoNotice: OFFLINE_NOTICE,
    sourceType,
    riskScore: score,
    classification,
    scamCategory:
      tactics.Authority >= 80
        ? 'Digital Arrest / Authority Impersonation'
        : tactics['Credential Harvest'] >= 80
        ? 'Bank KYC / Credential Phishing'
        : tactics.Greed >= 80
        ? 'Fake Job / Investment Scam'
        : 'Suspicious Unverified Message',
    summary:
      score >= 55
        ? 'Offline fallback detected high-risk social engineering indicators. Do not transfer funds, click links, or share OTPs.'
        : 'No high-confidence scam phrase matched in offline fallback, though external senders should still be verified independently.',
    indicators,
    suspiciousPhrases,
    manipulationTactics: Object.entries(tactics).map(([tactic, val]) => ({
      tactic,
      score: val,
      description: val >= 65 ? `Elevated ${tactic.toLowerCase()} signal.` : `Low ${tactic.toLowerCase()} signal.`,
    })),
    recommendedActions: [
      'Never share OTPs, PINs, or transfer money under pressure.',
      'Call the claimed institution or family member using a known saved number.',
      'Use Panic Mode and dial 1930 / cybercrime.gov.in if at risk.',
    ],
    verificationChecklist: [
      'Verify sender identity independently via an official website or saved contact.',
      'Do not click links or install APK files sent over chat.',
    ],
    confidence: score >= 70 ? 'Medium' : 'Low',
    limitations: OFFLINE_NOTICE,
  };
}

export function fallbackInspectUrl(rawUrl: string): LinkInspectionResult {
  let normalized = rawUrl.trim();
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalized)) {
    normalized = `http://${normalized}`;
  }
  const parsed = new URL(normalized);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported or unsafe URL scheme (${parsed.protocol}).`);
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const parts = host.split('.').filter(Boolean);
  const tld = parts.length > 1 ? parts[parts.length - 1] : 'none';
  const rootDomain = parts.length >= 2 ? `${parts[parts.length - 2]}.${tld}` : host;
  const anomalies: LinkInspectionResult['anomalies'] = [];
  let riskScore = 12;

  if (parsed.protocol !== 'https:') {
    riskScore += 20;
    anomalies.push({
      type: 'Unencrypted HTTP Protocol',
      severity: 'Medium',
      detail: 'Connection lacks HTTPS encryption.',
    });
  }
  if (/(sbi|hdfc|icici|paytm|indiapost|uidai)/i.test(host) && !host.endsWith('.gov.in') && !host.endsWith('.co.in') && !host.endsWith('.com')) {
    riskScore += 38;
    anomalies.push({
      type: 'Possible Brand Lookalike Domain',
      severity: 'Critical',
      detail: `Hostname (${host}) references a protected brand outside common official suffixes.`,
    });
  }
  if (['xyz', 'top', 'click', 'loan', 'tk', 'ml'].includes(tld)) {
    riskScore += 20;
    anomalies.push({
      type: 'High-Abuse Top-Level Domain',
      severity: 'Medium',
      detail: `The .${tld} TLD is commonly used in disposable phishing campaigns.`,
    });
  }
  if (/(127\.0\.0\.1|localhost|192\.168\.|10\.|169\.254\.)/.test(host)) {
    riskScore += 35;
    anomalies.push({
      type: 'Local / Private Network Target',
      severity: 'Critical',
      detail: 'Blocked locally in offline demo mode.',
    });
  }

  riskScore = Math.min(98, riskScore);
  const classification: RiskClassification =
    riskScore >= 75 ? 'Critical' : riskScore >= 50 ? 'High Risk' : riskScore >= 25 ? 'Suspicious' : 'Low Structural Risk';

  return {
    mode: 'demo',
    url: parsed.toString(),
    riskScore,
    classification,
    domainInfo: {
      scheme: parsed.protocol.replace(':', ''),
      isHttps: parsed.protocol === 'https:',
      hostname: host,
      rootDomain,
      subdomains: parts.length > 2 ? parts.slice(0, -2) : [],
      tld,
      path: parsed.pathname || '/',
      queryParams: Array.from(parsed.searchParams.keys()),
      resolvedIps: [],
      ssrfBlocked: false,
      ssrfReason: 'Server DNS inspection skipped in offline browser fallback.',
    },
    probeResult: { probed: false, note: OFFLINE_NOTICE },
    safeBrowsing: { configured: false, status: 'Offline Fallback (Not Checked)', matches: [] },
    anomalies,
    summary: `${OFFLINE_NOTICE} Client-side structural check scored ${riskScore}/100.`,
    recommendations: [
      'Type official bank or government domains manually instead of clicking chat links.',
      'Do not treat HTTPS as proof of legitimacy.',
    ],
    httpsDisclaimer:
      'HTTPS encrypts traffic in transit only—phishing sites routinely use free HTTPS certificates. HTTPS never proves a site is legitimate.',
  };
}

export function fallbackScanVoice(payload: {
  transcript?: string;
  durationSeconds?: number;
  scenarioTitle?: string;
}): VoiceAnalysisResult {
  const cleanTranscript = (payload.transcript || '').trim();
  if (!cleanTranscript) {
    throw new Error('Backend API is unreachable and no spoken transcript is available for offline analysis.');
  }
  const msgRes = fallbackScanMessage(cleanTranscript, 'voice_transcript');
  return {
    mode: 'demo',
    demoNotice: OFFLINE_NOTICE,
    durationSeconds: payload.durationSeconds || 15,
    scenarioTitle: payload.scenarioTitle,
    transcript: cleanTranscript,
    riskScore: msgRes.riskScore,
    classification: msgRes.classification,
    linguisticSummary: msgRes.summary,
    suspiciousStatements: msgRes.suspiciousPhrases.map((p) => ({
      quote: p.phrase,
      concern: p.reason,
    })),
    manipulationIndicators: msgRes.indicators.map((ind) => ({
      indicator: ind.name,
      level: ind.severity,
      detail: ind.explanation,
    })),
    syntheticVoiceAssessment: {
      biometricDetectorAvailable: false,
      status: 'Inconclusive — Linguistic Indicators Only',
      note: 'No biometric voice-cloning detector is active. Never infer voice-cloning certainty from transcription alone.',
    },
    recommendedNextSteps: msgRes.recommendedActions,
    limitations: OFFLINE_NOTICE,
  };
}

export function fallbackChat(message: string) {
  const lower = message.toLowerCase();
  const isPanic = /(arrest|police|cbi|threat|scared|panic|money|sent)/i.test(lower);
  return {
    mode: 'demo',
    demoNotice: OFFLINE_NOTICE,
    suggestedAction: isPanic ? 'panic_mode' : null,
    inlineAssessment: null,
    reply: isPanic
      ? 'Take a deep breath — you are safe right now. Hang up any threatening call, never transfer money or share OTPs, dial **1930** or visit **cybercrime.gov.in** in India, and open **Panic Mode** for guided steps.'
      : 'KAVACH offline fallback is active because the backend API is unreachable. Never share OTPs, PINs, or transfer money under urgency—always verify independently using a saved official number.',
  };
}
