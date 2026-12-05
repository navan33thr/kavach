import { callGemini, isGeminiConfigured } from './geminiService.js';
import { analyzeScamText } from './scamAnalyzer.js';

const CHAT_SYSTEM_PROMPT = `You are KAVACH AI, a calm, empathetic, trustworthy personal cybersecurity companion.

TONE & SAFETY GUIDELINES:
- Always speak calmly and reassure frightened users.
- NEVER blame, lecture, or shame users who may have clicked a link, shared details, or sent money.
- Use simple, plain English (suitable for elderly parents, students, and first-time smartphone users).
- Give concrete, step-by-step advice.
- For India cybercrime emergencies, advise calling 1930 or reporting at https://cybercrime.gov.in, plus contacting the bank's official fraud helpline immediately.
- Never claim you can automatically freeze accounts, trace scammers, or file police reports on their behalf.

If the user pastes a suspicious message or asks whether something is genuine, analyze the red flags clearly and tell them what to do next.`;

function generateDemoChatReply(message, language = 'en') {
  const lower = message.toLowerCase();

  if (/(threat|arrest|police|cbi|scared|panic|money|transferred|lost|sent)/i.test(lower)) {
    return {
      mode: 'demo',
      reply: `Take a deep breath — you are safe right now, and it is completely okay to ask for help. Scammers intentionally create panic so you cannot think clearly.

Here is what to do right away:
1. **Stop & Hang Up:** Do not send any more money, OTPs, or PINs. If they are on a video/voice call, disconnect immediately.
2. **Real Agencies Never Do This:** Indian Police, CBI, ED, RBI, and TRAI NEVER conduct "digital arrests" on WhatsApp/Skype or ask for money to clear your name.
3. **If You Already Sent Money or Shared Details:** Call your bank's official helpline immediately to freeze your card/account, and dial **1930** (National Cyber Crime Helpline) or report at **cybercrime.gov.in**.
4. **Open Panic Mode:** Click the red **Panic Mode** button in KAVACH for a guided checklist and to prepare your incident notes.`,
      suggestedAction: 'panic_mode',
    };
  }

  if (/(otp|kyc|bank|pin|cvv|link)/i.test(lower)) {
    return {
      mode: 'demo',
      reply: `Never share an OTP, ATM PIN, CVV, or install apps like AnyDesk/TeamViewer for anyone — even if the caller knows your name, account digits, or claims to be from your bank.

- **Why:** Legitimate banks never threaten to block your account within hours via an SMS link or ask for OTPs to "cancel" a charge or "update KYC".
- **Safe Step:** Open your bank's official mobile app directly, or call the customer care number printed on the back of your debit/credit card.`,
      suggestedAction: 'link_inspector',
    };
  }

  if (/(job|salary|telegram|work from home|task|investment|returns)/i.test(lower)) {
    return {
      mode: 'demo',
      reply: `Be very careful with unsolicited job or investment offers — especially ones that move to Telegram/WhatsApp or promise daily pay for liking videos or reviewing hotels.

**Key warning signs:**
- Asking for a "registration fee", "security deposit", or "tax" before releasing earnings.
- Guaranteed high returns with zero risk.
- Hiring without a real interview on an official company email domain.

You can paste the exact offer in KAVACH's **Scam Scanner** for a detailed breakdown.`,
      suggestedAction: 'scam_scanner',
    };
  }

  if (/(relative|son|daughter|friend|hospital|emergency|voice)/i.test(lower)) {
    return {
      mode: 'demo',
      reply: `Scammers now use short voice clips or fake caller IDs to pretend a relative is in an accident, arrested, or stranded abroad.

**How to verify safely in 30 seconds:**
1. Hang up politely or pause the chat.
2. Call your relative directly on the **phone number already saved in your contacts** (never the new number calling you).
3. Ask a private family question only they would know.`,
      suggestedAction: 'voiceguard',
    };
  }

  const langNote =
    language !== 'en'
      ? '\n\n*(Note: Live multilingual AI translation activates when GEMINI_API_KEY is connected on the server.)*'
      : '';

  return {
    mode: 'demo',
    reply: `I am here to help you stay safe — there is no question too small. You can paste any suspicious SMS, WhatsApp message, job offer, or link right here, or ask me about:

- Checking if a police/CBI or bank call is fake
- Protecting an elderly parent's phone
- What to do if someone asks for an OTP or UPI PIN
- How to report a cybercrime in India (Helpline **1930** / **cybercrime.gov.in**)${langNote}`,
    suggestedAction: null,
  };
}

export async function handleChatTurn({ message, history = [], language = 'en' }) {
  const cleanMsg = typeof message === 'string' ? message.trim() : '';
  if (!cleanMsg) {
    throw new Error('Message cannot be empty.');
  }

  // Check if user pasted a long/suspicious snippet directly in chat
  let inlineAssessment = null;
  if (cleanMsg.length > 65 && /(otp|kyc|arrest|cbi|upi|http|urgent|blocked|prize|telegram|fee)/i.test(cleanMsg)) {
    try {
      const scan = await analyzeScamText({ text: cleanMsg, sourceType: 'chat_paste', language });
      inlineAssessment = {
        riskScore: scan.riskScore,
        classification: scan.classification,
        scamCategory: scan.scamCategory,
      };
    } catch {
      // non-blocking
    }
  }

  if (!isGeminiConfigured()) {
    const demo = generateDemoChatReply(cleanMsg, language);
    return {
      ...demo,
      inlineAssessment,
      demoNotice: 'DEMO MODE: KAVACH AI is responding with curated safety playbooks because GEMINI_API_KEY is not configured.',
    };
  }

  try {
    const formattedHistory = history
      .slice(-8)
      .map((h) => `${h.role === 'user' ? 'User' : 'KAVACH AI'}: ${h.content}`)
      .join('\n');

    const prompt = `${formattedHistory ? `Recent Conversation:\n${formattedHistory}\n\n` : ''}User Language Preference: ${language}
User Message: ${cleanMsg}

Respond empathetically and clearly in markdown. If User Language Preference is not "en", include a short simple summary in that language at the end.`;

    const reply = await callGemini({
      systemPrompt: CHAT_SYSTEM_PROMPT,
      parts: [{ text: prompt }],
      expectJson: false,
      temperature: 0.4,
      timeoutMs: 20000,
    });

    return {
      mode: 'live_ai',
      reply,
      inlineAssessment,
      suggestedAction:
        inlineAssessment && inlineAssessment.riskScore >= 70 ? 'panic_mode' : null,
    };
  } catch (err) {
    const demo = generateDemoChatReply(cleanMsg, language);
    return {
      ...demo,
      inlineAssessment,
      demoNotice: `Live AI unavailable (${err.message}). Showing calm safety guidance in Demo Mode.`,
    };
  }
}

export async function handleSimulatorTurn({ scenarioId, scenarioTitle, turnNumber, userMessage, history = [] }) {
  if (!isGeminiConfigured()) {
    return null; // Frontend simulator handles deterministic branching cleanly in Demo Mode
  }

  try {
    const systemPrompt = `You are running a FICTIONAL cybersecurity training simulation for KAVACH ("Learn & Practice").
Scenario: ${scenarioTitle} (${scenarioId}).
Roleplay as the fictional scammer for up to 3-4 turns so the user practices spotting red flags, then provide educational feedback if turnNumber >= 3 or if the user firmly refuses/verifies.
NEVER ask for real personal data. Keep it clearly fictional.

Return ONLY valid JSON:
{
  "scammerReply": "<next realistic fictional scammer message, or closing message>",
  "shouldFinish": <boolean>,
  "userDecisionQuality": "<Safe | Caution | Risky>",
  "coachingHint": "<brief 1-sentence tip on what just happened>"
}`;

    const historyText = history
      .map((m) => `${m.sender === 'user' ? 'Trainee' : 'Scammer (Fictional)'}: ${m.text}`)
      .join('\n');

    const result = await callGemini({
      systemPrompt,
      parts: [
        {
          text: `Turn: ${turnNumber}\nHistory:\n${historyText}\nTrainee latest response: ${userMessage}`,
        },
      ],
      expectJson: true,
      temperature: 0.4,
      timeoutMs: 15000,
    });

    return { mode: 'live_ai', ...result };
  } catch {
    return null;
  }
}
