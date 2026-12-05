import { callGemini, isGeminiConfigured } from './geminiService.js';
import { TtlCache } from './cache.js';

const ALLOWED_SOURCE_TYPES = new Set([
  'message',
  'whatsapp',
  'digital_arrest',
  'bank_notification',
  'job_offer',
  'email',
  'voice_transcript',
  'chat_paste',
]);

const ALLOWED_LANGUAGES = new Set(['en', 'hi', 'ta', 'te']);

const scamCache = new TtlCache({ maxEntries: 150, ttlMs: 5 * 60 * 1000 });

const PATTERNS = {
  authority:
    /(cbi|ncb|enforcement directorate|cyber crime|police|trai|customs|arrest warrant|digital arrest|money laundering|aadhaar.*misuse|sim.*block)/i,
  authorityPhrase:
    /(?:cbi|ncb|trai|enforcement directorate|cyber\s*crime|arrest\s*warrant|digital\s*arrest|money\s*laundering|illegal\s*parcel)[^.!?\n]{0,45}/i,
  urgency:
    /(within\s*\d+\s*(?:min|hour|hr)|immediately|urgent|today only|last warning|expire|suspended|blocked\s*(?:today|soon|in\s*\d+)|act now)/i,
  urgencyPhrase:
    /(?:within\s*\d+\s*(?:minutes?|hours?|hrs?)|immediately|urgent(?:ly)?|last\s*warning|blocked\s*(?:today|in\s*\d+\s*hours?))[^.!?\n]{0,30}/i,
  credentials:
    /(otp|cvv|pin|password|kyc|pan\s*card|aadhaar|anydesk|teamviewer|quicksupport|apk|verify\s*account)/i,
  credentialsPhrase:
    /(?:update\s*(?:your\s*)?kyc|share\s*(?:the\s*)?otp|anydesk|teamviewer|pan\s*(?:card|details)|account\s*(?:will\s*be\s*)?(?:blocked|suspended))[^.!?\n]{0,40}/i,
  payment:
    /(transfer|upi|pay\s*rs|₹|inr|\$\d+|deposit|processing\s*fee|registration\s*fee|fine|bail|verification\s*amount|refund\s*after)/i,
  paymentPhrase:
    /(?:transfer|deposit|pay|send|upi|registration\s*fee|processing\s*fee|verification\s*(?:amount|charge))[^.!?\n]{0,45}/i,
  secrecy:
    /(do not tell|don't tell|keep\s*(?:this\s*)?confidential|stay on\s*(?:the\s*)?(?:call|video)|don't disconnect|nobody should know)/i,
  secrecyPhrase:
    /(?:do\s*not\s*tell|don't\s*tell|stay\s*on\s*(?:the\s*)?(?:call|video)|keep\s*(?:it\s*)?confidential|don't\s*disconnect)[^.!?\n]{0,35}/i,
  lure:
    /(work from home|daily\s*income|part[\s-]*time\s*job|telegram|guaranteed\s*returns|double\s*your\s*money|won\s*a\s*lottery|prize|selected\s*for\s*job|hr\s*department)/i,
  lurePhrase:
    /(?:guaranteed\s*returns|daily\s*(?:income|earning)|part[\s-]*time\s*job|telegram\s*(?:task|group)|won\s*(?:a\s*)?lottery)[^.!?\n]{0,40}/i,
  url: /https?:\/\/[^\s]+/i,
};

const SYSTEM_PROMPT = `You are KAVACH, an expert cybersecurity and anti-fraud analyst protecting everyday citizens, elderly parents, students, and job seekers from AI-powered scams.

Analyze the submitted message across ALL 10 fraud vectors:
1. Authority impersonation (police, CBI, ED, RBI, TRAI, customs, bank officials, HR)
2. Artificial urgency (countdowns, "within 2 hours", immediate arrest/block)
3. Threatening language (legal action, warrant, account freeze, blackmail)
4. Emotional manipulation (fear, greed, family emergency, guilt, excitement)
5. Requests for money (fees, fines, deposits, bail, "refundable verification")
6. Requests for OTP, PIN, CVV, passwords, or remote-access apps (AnyDesk, TeamViewer)
7. Suspicious payment instructions (personal UPI IDs, QR codes to receive money, crypto, gift cards)
8. Fake job opportunities (pay-for-tasks, registration fee, unrealistic salary without interview)
9. Investment fraud indicators (guaranteed returns, fake trading apps, VIP Telegram groups)
10. Social engineering patterns (secrecy demands, "stay on video call", isolation from family)

IMPORTANT SAFETY RULES:
- Explain WHY a message is suspicious or unclear, never just output a score.
- Do NOT label a message "Safe" merely because obvious keywords are missing. If context is short or ambiguous, mark it "Suspicious" or state uncertainty clearly in confidence & limitations.
- Extract EXACT substrings from the input for suspiciousPhrases whenever possible.
- Never invent external facts or claim a sender is verified.

Return ONLY valid JSON matching this exact structure:
{
  "riskScore": <integer 0-100>,
  "classification": "<Safe | Suspicious | High Risk | Critical>",
  "scamCategory": "<string, e.g. Digital Arrest Scam | Bank KYC Phishing | Job Scam | Investment Fraud | Benign / Low-Signal | Ambiguous>",
  "summary": "<2-3 clear sentences explaining the risk in plain English>",
  "indicators": [
    { "name": "<indicator name>", "severity": "<Low | Medium | High | Critical>", "explanation": "<why this was flagged>" }
  ],
  "suspiciousPhrases": [
    { "phrase": "<exact substring from input>", "reason": "<why risky>", "category": "<tactic category>" }
  ],
  "manipulationTactics": [
    { "tactic": "<Authority | Urgency | Fear | Greed | Secrecy | Credential Harvest>", "score": <integer 0-100>, "description": "<brief explanation>" }
  ],
  "recommendedActions": ["<actionable step 1>", "<actionable step 2>"],
  "verificationChecklist": ["<independent verification step 1>", "<step 2>"],
  "confidence": "<Low | Medium | High>",
  "limitations": "<honest note on uncertainty and verification limits>",
  "localizedExplanation": "<if targetLanguage is not en, short simple translation/explanation in that language, else empty string>"
}`;

function extractPhrase(text, regex, category, reason) {
  const match = text.match(regex);
  if (match && match[0]) {
    return [{ phrase: match[0], reason, category }];
  }
  return [];
}

function runHeuristicDemoAnalysis(text, sourceType = 'message', language = 'en') {
  const lower = text.toLowerCase();
  const indicators = [];
  const suspiciousPhrases = [];
  let score = 12;

  const tacticScores = {
    Authority: 8,
    Urgency: 10,
    Fear: 8,
    Greed: 5,
    Secrecy: 5,
    'Credential Harvest': 6,
  };

  if (PATTERNS.authority.test(lower)) {
    score += 36;
    tacticScores.Authority = 92;
    tacticScores.Fear = 88;
    indicators.push({
      name: 'Authority & Law Enforcement Impersonation',
      severity: 'Critical',
      explanation:
        'References police, CBI, TRAI, customs, or arrest warrants—a hallmark of "Digital Arrest" coercion scams.',
    });
    suspiciousPhrases.push(
      ...extractPhrase(
        text,
        PATTERNS.authorityPhrase,
        'Authority Impersonation',
        'Real Indian law enforcement agencies never conduct interrogations, issue warrants, or demand settlements via WhatsApp/Skype/video calls.'
      )
    );
  }

  if (PATTERNS.urgency.test(lower)) {
    score += 22;
    tacticScores.Urgency = 86;
    indicators.push({
      name: 'Artificial Urgency & Time Pressure',
      severity: 'High',
      explanation:
        'Pressures the victim to act immediately before they can pause, verify, or consult family members.',
    });
    suspiciousPhrases.push(
      ...extractPhrase(
        text,
        PATTERNS.urgencyPhrase,
        'Artificial Urgency',
        'Urgency is engineered to bypass critical thinking.'
      )
    );
  }

  if (PATTERNS.credentials.test(lower)) {
    score += 26;
    tacticScores['Credential Harvest'] = 90;
    indicators.push({
      name: 'Credential / KYC / Remote-Access Solicitation',
      severity: 'High',
      explanation:
        'Mentions sensitive authentication items (OTP, KYC, PAN) or remote screen-sharing tools used to take over banking apps.',
    });
    suspiciousPhrases.push(
      ...extractPhrase(
        text,
        PATTERNS.credentialsPhrase,
        'Credential Harvest',
        'Banks never ask for OTPs, remote-access apps, or urgent KYC links via SMS/WhatsApp.'
      )
    );
  }

  if (PATTERNS.payment.test(lower)) {
    score += 24;
    tacticScores.Fear = Math.max(tacticScores.Fear, 72);
    indicators.push({
      name: 'Suspicious Payment or Fee Instruction',
      severity: 'High',
      explanation:
        'Requests money transfer, "verification deposit", fine, or upfront fee—legitimate agencies and employers do not operate this way.',
    });
    suspiciousPhrases.push(
      ...extractPhrase(
        text,
        PATTERNS.paymentPhrase,
        'Payment Coercion',
        'Direct transfer requests under pressure or for job/refund clearance are major fraud signals.'
      )
    );
  }

  if (PATTERNS.secrecy.test(lower)) {
    score += 20;
    tacticScores.Secrecy = 94;
    indicators.push({
      name: 'Isolation & Secrecy Tactics',
      severity: 'Critical',
      explanation:
        'Instructs the target not to inform family or hang up—designed to prevent outside intervention.',
    });
    suspiciousPhrases.push(
      ...extractPhrase(
        text,
        PATTERNS.secrecyPhrase,
        'Isolation',
        'Secrecy demands are a signature psychological control tactic.'
      )
    );
  }

  if (PATTERNS.lure.test(lower)) {
    score += 24;
    tacticScores.Greed = 85;
    indicators.push({
      name: 'Unrealistic Job / Investment / Reward Lure',
      severity: 'High',
      explanation:
        'Promises easy daily earnings, guaranteed investment returns, or unprompted job offers.',
    });
    suspiciousPhrases.push(
      ...extractPhrase(
        text,
        PATTERNS.lurePhrase,
        'Financial Lure',
        'Task scams and fake high-return groups start with small payouts before locking larger deposits.'
      )
    );
  }

  const urlMatch = text.match(PATTERNS.url);
  if (urlMatch) {
    score += 16;
    indicators.push({
      name: 'Embedded External Link',
      severity: 'Medium',
      explanation: `Contains an external link (${urlMatch[0]}). Inspect URLs in Link Inspector before opening.`,
    });
    suspiciousPhrases.push({
      phrase: urlMatch[0],
      reason: 'Unverified URL inside an unsolicited message should never be clicked directly.',
      category: 'Phishing Vector',
    });
  }

  score = Math.min(98, Math.max(8, score));

  let classification = 'Suspicious';
  if (score >= 80) classification = 'Critical';
  else if (score >= 55) classification = 'High Risk';

  if (indicators.length === 0 && text.trim().length > 25) {
    score = 15;
    indicators.push({
      name: 'No Explicit Fraud Keywords Detected (Unverified Sender)',
      severity: 'Low',
      explanation:
        'No overt scam phrases were matched in Demo Mode, but absence of keywords does not guarantee the sender is legitimate.',
    });
  } else if (indicators.length === 0) {
    score = 24;
    indicators.push({
      name: 'Insufficient Context',
      severity: 'Low',
      explanation: 'Message is too brief to verify intent safely. Always verify sender identity independently.',
    });
  }

  let scamCategory = 'Suspicious Unverified Message';
  if (tacticScores.Authority >= 80) scamCategory = 'Digital Arrest / Authority Impersonation';
  else if (tacticScores['Credential Harvest'] >= 80) scamCategory = 'Bank KYC / Credential Phishing';
  else if (tacticScores.Greed >= 80) scamCategory = 'Fake Job / Investment Scam';
  else if (indicators.length <= 1 && score < 25) scamCategory = 'Low-Signal / Unverified Communication';

  const manipulationTactics = Object.entries(tacticScores).map(([tactic, val]) => ({
    tactic,
    score: val,
    description:
      val >= 65
        ? `Strong ${tactic.toLowerCase()} pressure detected in phrasing.`
        : val >= 30
        ? `Moderate ${tactic.toLowerCase()} cues observed.`
        : `Minimal ${tactic.toLowerCase()} signal detected.`,
  }));

  const languageHints = {
    hi:
      score >= 55
        ? 'चेतावनी: इस संदेश में धोखाधड़ी के गंभीर संकेत हैं। किसी भी लिंक पर क्लिक न करें, OTP साझा न करें और पैसे न भेजें। तुरंत परिवार या 1930 हेल्पलाइन से बात करें।'
        : 'सावधानी: किसी भी अनजान संदेश पर भरोसा करने से पहले आधिकारिक नंबर से स्वयं जांच करें।',
    ta:
      score >= 55
        ? 'எச்சரிக்கை: இந்தச் செய்தியில் மோசடி அறிகுறிகள் உள்ளன. OTP பகிர வேண்டாம், பணம் அனுப்ப வேண்டாம். 1930 உதவி எண்ணை அழைக்கவும்.'
        : 'கவனம்: தெரியாத நபரின் செய்தியை அதிகாரப்பூர்வ சேனல் மூலம் உறுதிப்படுத்தவும்.',
    te:
      score >= 55
        ? 'హెచ్చరిక: ఈ సందేశంలో మోసం సంకేతాలు ఉన్నాయి. OTP లేదా డబ్బు పంపవద్దు. వెంటనే 1930 కు కాల్ చేయండి.'
        : 'జాగ్రత్త: ఏదైనా అభ్యర్థనను అధికారిక నంబర్ ద్వారా నిర్ధారించుకోండి.',
  };

  return {
    mode: 'demo',
    demoNotice:
      'DEMO MODE: Server GEMINI_API_KEY is not configured. Result generated by local deterministic pattern engine for demonstration.',
    sourceType,
    riskScore: score,
    classification,
    scamCategory,
    summary:
      score >= 55
        ? `This ${sourceType} exhibits high-risk social engineering indicators consistent with ${scamCategory}. Do not comply with payment, secrecy, or link-click instructions.`
        : `No high-confidence fraud signature matched in Demo Mode, however KAVACH never marks unverified external messages as guaranteed safe without independent sender verification.`,
    indicators,
    suspiciousPhrases: suspiciousPhrases.slice(0, 6),
    manipulationTactics,
    recommendedActions:
      score >= 55
        ? [
            'Do NOT transfer money, share OTPs, or install remote screen-sharing apps.',
            'Disconnect immediately and do not stay on forced video/voice calls.',
            'Verify independently by calling your bank or agency using an official number from their website or back of your card.',
            'If money was lost or threats continue, open Panic Mode and report to 1930 / cybercrime.gov.in.',
          ]
        : [
            'Verify the sender through a known, independent phone number before acting.',
            'Inspect any links in the Link Inspector rather than clicking them.',
            'Consult a trusted family member if the message asks for money or personal details.',
          ],
    verificationChecklist: [
      'Check the sender phone number or official email domain character-by-character.',
      'Contact the claimed organization using a number you looked up independently.',
      'Confirm whether the agency legally communicates via WhatsApp or demands instant payment (police/RBI never do).',
    ],
    confidence: score >= 70 ? 'High' : 'Medium',
    limitations:
      'Running in Demo Mode (heuristic text analysis). Text analysis cannot inspect live sender telecom metadata or verify real-world identity on its own.',
    localizedExplanation: language !== 'en' ? languageHints[language] || '' : '',
  };
}

/**
 * Analyses a suspicious message across 10 fraud vectors using Gemini AI or Demo Mode fallback.
 */
export async function analyzeScamText({ text, sourceType = 'message', language = 'en' }) {
  const cleanText = typeof text === 'string' ? text.trim() : '';
  if (!cleanText || cleanText.length < 4) {
    throw new Error('Please provide a message of at least 4 characters to analyse.');
  }
  if (cleanText.length > 15000) {
    throw new Error('Message exceeds maximum length of 15,000 characters.');
  }

  const safeSource = ALLOWED_SOURCE_TYPES.has(sourceType) ? sourceType : 'message';
  const safeLanguage = ALLOWED_LANGUAGES.has(language) ? language : 'en';
  const modeKey = isGeminiConfigured() ? 'live' : 'demo';
  const cacheKey = `${modeKey}|${safeSource}|${safeLanguage}|${cleanText}`;

  const cached = scamCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  if (!isGeminiConfigured()) {
    const demoResult = runHeuristicDemoAnalysis(cleanText, safeSource, safeLanguage);
    scamCache.set(cacheKey, demoResult);
    return demoResult;
  }

  try {
    const userPrompt = `Source Type: ${safeSource}
Requested Secondary Language Summary: ${safeLanguage}

Analyze this content carefully:
"""
${cleanText}
"""`;

    const aiResult = await callGemini({
      systemPrompt: SYSTEM_PROMPT,
      parts: [{ text: userPrompt }],
      expectJson: true,
      temperature: 0.2,
    });

    const riskScore = Math.max(0, Math.min(100, Math.round(Number(aiResult.riskScore) || 50)));
    const result = {
      mode: 'live_ai',
      sourceType: safeSource,
      riskScore,
      classification:
        aiResult.classification ||
        (riskScore >= 75 ? 'Critical' : riskScore >= 50 ? 'High Risk' : 'Suspicious'),
      scamCategory: aiResult.scamCategory || 'Potential Social Engineering',
      summary: aiResult.summary || 'Analysis completed.',
      indicators: Array.isArray(aiResult.indicators) ? aiResult.indicators : [],
      suspiciousPhrases: Array.isArray(aiResult.suspiciousPhrases)
        ? aiResult.suspiciousPhrases
        : [],
      manipulationTactics: Array.isArray(aiResult.manipulationTactics)
        ? aiResult.manipulationTactics
        : [],
      recommendedActions: Array.isArray(aiResult.recommendedActions)
        ? aiResult.recommendedActions
        : [],
      verificationChecklist: Array.isArray(aiResult.verificationChecklist)
        ? aiResult.verificationChecklist
        : [],
      confidence: aiResult.confidence || 'Medium',
      limitations:
        aiResult.limitations ||
        'AI analysis evaluates linguistic and psychological fraud cues; always verify sender identity through official channels.',
      localizedExplanation: aiResult.localizedExplanation || '',
    };
    scamCache.set(cacheKey, result);
    return result;
  } catch (err) {
    const fallback = runHeuristicDemoAnalysis(cleanText, safeSource, safeLanguage);
    fallback.demoNotice = `Live AI unavailable (${err.message}). Showing explicit DEMO fallback analysis.`;
    return fallback;
  }
}
