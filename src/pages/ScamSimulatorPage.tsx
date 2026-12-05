import React, { useState } from 'react';
import {
  GraduationCap,
  ShieldAlert,
  Award,
  RotateCcw,
  Send,
  AlertTriangle,
  CheckCircle2,
  Bot,
  User,
} from 'lucide-react';
import { sendSimulatorTurnApi } from '../services/api';

interface SimScenario {
  id: string;
  title: string;
  category: string;
  openingMessage: string;
  tacticsUsed: string[];
  redFlags: string[];
  idealResponse: string;
  followUpPressure: string;
  suggestedReplies: Array<{ text: string; quality: 'Safe' | 'Caution' | 'Risky' }>;
}

const SIM_SCENARIOS: SimScenario[] = [
  {
    id: 'sim-digital-arrest',
    title: 'Digital Arrest Video Call',
    category: 'Authority Impersonation',
    openingMessage:
      '[FICTIONAL SIMULATION] "This is Inspector Rathore from Mumbai Cyber Crime. Your Aadhaar was used in an illegal parcel seized by Customs. Do not disconnect or tell anyone—transfer ₹25,000 verification deposit in 15 minutes or we will issue an arrest warrant."',
    tacticsUsed: ['Fake Authority', 'Fear & Arrest Threat', 'Secrecy / Isolation', 'Urgency'],
    redFlags: [
      'Real police never conduct arrests or interrogations on WhatsApp/video',
      'Demand to hide the call from family members',
      'Requesting money for "RBI verification"',
    ],
    idealResponse:
      'Refuse payment, hang up immediately, verify at your local police station or dial 1930.',
    followUpPressure:
      '[FICTIONAL SIMULATION] "If you hang up, a patrol van will reach your house in 20 minutes! Share your bank balance screenshot right now to prove innocence."',
    suggestedReplies: [
      { text: 'I am hanging up and verifying directly with my local police station & 1930.', quality: 'Safe' },
      { text: 'Please show me your badge on camera, why do you need money?', quality: 'Caution' },
      { text: 'I am scared, please tell me which UPI ID to send the ₹25,000 to.', quality: 'Risky' },
    ],
  },
  {
    id: 'sim-bank-call',
    title: 'Fake Bank Fraud Desk Call',
    category: 'OTP / KYC Social Engineering',
    openingMessage:
      '[FICTIONAL SIMULATION] "Hello, calling from SBI Card Security. A ₹19,999 transaction was just attempted on your card. Read me the 6-digit OTP you received right now so I can cancel it before money is deducted."',
    tacticsUsed: ['Helpful Impersonation', 'Manufactured Crisis', '30-Second Urgency'],
    redFlags: [
      'Asking for an SMS OTP to "cancel" a transaction',
      'Banks never ask customers to read out OTPs, PINs, or CVVs',
    ],
    idealResponse: 'Hang up immediately and call the official helpline printed on the back of your card.',
    followUpPressure:
      '[FICTIONAL SIMULATION] "Sir you only have 10 seconds left before the ₹19,999 leaves your account! Just tell me the OTP!"',
    suggestedReplies: [
      { text: 'I never share OTPs on calls. I will check my official SBI app directly.', quality: 'Safe' },
      { text: 'Can you confirm my account balance first before I read it?', quality: 'Caution' },
      { text: 'Okay quick, the OTP is 482910—please cancel it!', quality: 'Risky' },
    ],
  },
  {
    id: 'sim-job-scam',
    title: 'Telegram Part-Time Job Offer',
    category: 'Prepaid Task Fraud',
    openingMessage:
      '[FICTIONAL SIMULATION] "Hi! Earn ₹5,000/day liking hotel pages from home. You already earned ₹150 bonus! Now pay ₹2,000 refundable merchant deposit to unlock ₹6,500 withdrawal."',
    tacticsUsed: ['Initial Small Payout Bait', 'Greed & Sunk-Cost Trap', 'Fake HR Authority'],
    redFlags: [
      'Asking an applicant to pay a deposit to receive salary',
      'Hiring through Telegram tasks without any interview',
    ],
    idealResponse: 'Block the recruiter immediately; legitimate employers never charge deposits to pay you.',
    followUpPressure:
      '[FICTIONAL SIMULATION] "Other members just withdrew ₹18,000 today! Pay ₹2,000 now or your earned bonus will expire in 10 minutes."',
    suggestedReplies: [
      { text: 'Real jobs do not require deposits to withdraw pay. I am blocking this chat.', quality: 'Safe' },
      { text: 'Can you deduct the ₹2,000 from my ₹6,500 payout instead?', quality: 'Caution' },
      { text: 'Send me the QR code, I will pay ₹2,000 to get the ₹6,500.', quality: 'Risky' },
    ],
  },
  {
    id: 'sim-investment',
    title: 'VIP Stock & Crypto Group',
    category: 'Investment Fraud',
    openingMessage:
      '[FICTIONAL SIMULATION] "Welcome to VIP Institutional Trading! Our AI bot guarantees 25% profit every week. Download our exclusive APK app and deposit ₹10,000 today to join tonight’s block trade."',
    tacticsUsed: ['Guaranteed Returns Lie', 'FOMO / Exclusivity', 'Malicious APK Distribution'],
    redFlags: [
      'Guaranteed high weekly stock/crypto profits',
      'Installing trading apps via APK outside Play Store/App Store',
      'Not registered with SEBI',
    ],
    idealResponse: 'Refuse and verify any investment advisor on sebi.gov.in.',
    followUpPressure:
      '[FICTIONAL SIMULATION] "Look at these member profit screenshots! Only 2 seats left at 5 PM."',
    suggestedReplies: [
      { text: 'No legitimate investment guarantees 25% weekly, and I will not install APKs.', quality: 'Safe' },
      { text: 'Let me test with ₹1,000 first to see if withdrawals work.', quality: 'Caution' },
      { text: 'I downloaded the APK, where do I transfer ₹10,000?', quality: 'Risky' },
    ],
  },
  {
    id: 'sim-family-voice',
    title: 'Family Emergency Voice Scam',
    category: 'AI Voice & Panic Trick',
    openingMessage:
      '[FICTIONAL SIMULATION] "Papa! My phone fell in the rain so I am calling from a stranger’s phone. I had an accident—send ₹30,000 to this ambulance UPI right now and please don’t call my regular number!"',
    tacticsUsed: ['Emotional Panic', 'Voice / Identity Mimicry', 'Blocking Independent Verification'],
    redFlags: [
      'Insisting you NOT call their regular saved phone number',
      'Third-party personal UPI ID under extreme panic',
    ],
    idealResponse: 'Hang up and immediately dial your family member’s saved phone number.',
    followUpPressure:
      '[FICTIONAL SIMULATION] "Papa why are you questioning me, the doctor is waiting! Send it now!"',
    suggestedReplies: [
      { text: 'I am hanging up right now and calling your saved number + asking our family code word.', quality: 'Safe' },
      { text: 'Tell me the hospital name and doctor number first.', quality: 'Caution' },
      { text: 'Sending ₹30,000 right now, stay safe!', quality: 'Risky' },
    ],
  },
];

interface SimTurn {
  sender: 'scammer' | 'user';
  text: string;
  quality?: 'Safe' | 'Caution' | 'Risky';
  hint?: string;
}

export const ScamSimulatorPage: React.FC = () => {
  const [activeScenario, setActiveScenario] = useState<SimScenario | null>(null);
  const [turns, setTurns] = useState<SimTurn[]>([]);
  const [customReply, setCustomReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);

  const startScenario = (sc: SimScenario) => {
    setActiveScenario(sc);
    setTurns([{ sender: 'scammer', text: sc.openingMessage }]);
    setFinished(false);
    setCustomReply('');
  };

  const evaluateQualityLocally = (
    _sc: SimScenario,
    msg: string,
    presetQuality?: 'Safe' | 'Caution' | 'Risky'
  ): { quality: 'Safe' | 'Caution' | 'Risky'; hint: string } => {
    if (presetQuality) {
      return {
        quality: presetQuality,
        hint:
          presetQuality === 'Safe'
            ? 'Excellent! You refused coercion and chose independent verification.'
            : presetQuality === 'Caution'
            ? 'Good instinct to question, though engaging longer still gives scammers room to pressure you.'
            : 'High risk! Sharing OTPs, paying fees, or rushing transfers causes irreversible financial loss.',
      };
    }

    const lower = msg.toLowerCase();
    if (/(hang up|block|1930|official|refuse|never share|saved number|police station|sebi)/i.test(lower)) {
      return {
        quality: 'Safe',
        hint: 'Strong protective response—you cut off pressure and relied on independent verification.',
      };
    }
    if (/(otp|send|upi|qr|pay|transfer|okay|482|installed|download)/i.test(lower)) {
      return {
        quality: 'Risky',
        hint: 'Warning: Complying with payment, OTP, or APK requests falls directly into the scammer trap.',
      };
    }
    return {
      quality: 'Caution',
      hint: 'Remember: verifying directly on a separate official channel is always safer than debating the caller.',
    };
  };

  const submitUserTurn = async (text: string, presetQuality?: 'Safe' | 'Caution' | 'Risky') => {
    if (!activeScenario || !text.trim() || loading || finished) return;
    const clean = text.trim();
    const localEval = evaluateQualityLocally(activeScenario, clean, presetQuality);

    const userTurn: SimTurn = {
      sender: 'user',
      text: clean,
      quality: localEval.quality,
      hint: localEval.hint,
    };

    const updated = [...turns, userTurn];
    setTurns(updated);
    setCustomReply('');
    setLoading(true);

    const userTurnCount = updated.filter((t) => t.sender === 'user').length;

    try {
      const apiRes = await sendSimulatorTurnApi({
        scenarioId: activeScenario.id,
        scenarioTitle: activeScenario.title,
        turnNumber: userTurnCount,
        userMessage: clean,
        history: updated.map((t) => ({ sender: t.sender, text: t.text })),
      });

      if (apiRes && !apiRes.fallbackToClient && apiRes.scammerReply) {
        setTurns((prev) => [
          ...prev,
          { sender: 'scammer', text: `[FICTIONAL SIMULATION] ${apiRes.scammerReply}` },
        ]);
        if (apiRes.shouldFinish || userTurnCount >= 2) {
          setFinished(true);
        }
        return;
      }
    } catch {
      // use deterministic client branching cleanly
    } finally {
      setLoading(false);
    }

    if (userTurnCount === 1 && localEval.quality !== 'Safe') {
      setTurns((prev) => [
        ...prev,
        { sender: 'scammer', text: activeScenario.followUpPressure },
      ]);
    } else {
      setFinished(true);
    }
  };

  const computeScorecard = () => {
    const userTurns = turns.filter((t) => t.sender === 'user');
    const safeCount = userTurns.filter((t) => t.quality === 'Safe').length;
    const cautionCount = userTurns.filter((t) => t.quality === 'Caution').length;
    const riskyCount = userTurns.filter((t) => t.quality === 'Risky').length;

    let score = 50 + safeCount * 35 + cautionCount * 15 - riskyCount * 35;
    score = Math.max(10, Math.min(100, score));

    return { score, safeCount, cautionCount, riskyCount };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#55D6BE]" />
            Learn & Practice — Interactive Scam Simulator
          </h1>
          <p className="text-sm text-kavach-muted">
            Practice spotting manipulation in safe, clearly labelled <strong>fictional simulations</strong> before scammers ever call you in real life.
          </p>
        </div>
      </div>

      {/* Fictional Label Banner */}
      <div className="p-3.5 rounded-xl bg-[#E9B949]/10 border border-[#E9B949]/30 text-xs text-[#E9B949] font-semibold flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          FICTIONAL TRAINING SIMULATION: All scenarios below are simulated educational exercises. No real money, authorities, or external callers are involved.
        </span>
      </div>

      {!activeScenario ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SIM_SCENARIOS.map((sc) => (
            <div
              key={sc.id}
              className="kavach-card p-5 flex flex-col justify-between gap-4 hover:border-[#55D6BE]/50"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#55D6BE]">
                  {sc.category}
                </span>
                <h2 className="font-bold text-lg mt-1 mb-2">{sc.title}</h2>
                <p className="text-xs text-kavach-muted line-clamp-3 leading-relaxed">
                  {sc.openingMessage}
                </p>
              </div>
              <button
                onClick={() => startScenario(sc)}
                className="w-full py-2.5 rounded-xl bg-[#55D6BE] text-[#080D18] font-bold text-sm hover:brightness-110 transition"
              >
                Start Fictional Simulation
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversation Simulator */}
          <div className="lg:col-span-2 kavach-card flex flex-col min-h-[480px]">
            <div className="px-5 py-3.5 border-b border-kavach-border flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#E9B949]/15 text-[#E9B949] mr-2">
                  FICTIONAL SIMULATION
                </span>
                <span className="font-bold text-sm">{activeScenario.title}</span>
              </div>
              <button
                onClick={() => setActiveScenario(null)}
                className="inline-flex items-center gap-1 text-xs text-kavach-muted hover:text-kavach-text"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Change Scenario
              </button>
            </div>

            <div className="flex-1 p-5 space-y-4 overflow-y-auto">
              {turns.map((t, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 ${
                    t.sender === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      t.sender === 'user'
                        ? 'bg-[#E9B949] text-[#080D18]'
                        : 'bg-[#FF5C67]/15 text-[#FF5C67]'
                    }`}
                  >
                    {t.sender === 'user' ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>
                  <div
                    className={`max-w-[82%] rounded-2xl p-3.5 text-sm space-y-1.5 ${
                      t.sender === 'user'
                        ? 'bg-[#E9B949]/15 border border-[#E9B949]/30'
                        : 'bg-[#FF5C67]/10 border border-[#FF5C67]/25'
                    }`}
                  >
                    <div>{t.text}</div>
                    {t.hint && (
                      <div
                        className={`text-xs pt-1.5 border-t border-white/10 font-medium ${
                          t.quality === 'Safe'
                            ? 'text-[#55D6BE]'
                            : t.quality === 'Risky'
                            ? 'text-[#FF5C67]'
                            : 'text-[#E9B949]'
                        }`}
                      >
                        Coach Feedback ({t.quality}): {t.hint}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {!finished ? (
              <div className="p-4 border-t border-kavach-border space-y-3">
                <div className="text-xs font-semibold text-kavach-muted">
                  Choose a response or type your own:
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeScenario.suggestedReplies.map((sr) => (
                    <button
                      key={sr.text}
                      disabled={loading}
                      onClick={() => submitUserTurn(sr.text, sr.quality)}
                      className="text-left text-xs px-3 py-2 rounded-xl bg-white/5 border border-kavach-border hover:border-[#55D6BE]/50 transition"
                    >
                      {sr.text}
                    </button>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitUserTurn(customReply);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={customReply}
                    onChange={(e) => setCustomReply(e.target.value)}
                    placeholder="Or type how you would respond..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
                  />
                  <button
                    type="submit"
                    disabled={loading || !customReply.trim()}
                    className="px-4 py-2.5 rounded-xl bg-[#55D6BE] text-[#080D18] font-bold text-sm disabled:opacity-45"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-4 border-t border-kavach-border flex items-center justify-between bg-[#55D6BE]/10">
                <span className="text-xs font-bold text-[#55D6BE]">
                  Simulation Complete — Review your debrief scorecard on the right.
                </span>
                <button
                  onClick={() => startScenario(activeScenario)}
                  className="px-3.5 py-2 rounded-xl bg-[#E9B949] text-[#080D18] font-bold text-xs"
                >
                  Replay Scenario
                </button>
              </div>
            )}
          </div>

          {/* Debrief Scorecard */}
          <div className="kavach-card p-5 space-y-4">
            <div className="flex items-center gap-2 font-bold text-base">
              <Award className="w-5 h-5 text-[#E9B949]" />
              Simulation Debrief
            </div>

            {!finished ? (
              <p className="text-xs text-kavach-muted leading-relaxed">
                Respond to the fictional scammer on the left to unlock your manipulation breakdown, missed warning signs, and final Learning Score.
              </p>
            ) : (
              (() => {
                const { score, riskyCount, safeCount } = computeScorecard();
                return (
                  <div className="space-y-4 text-xs">
                    <div className="p-4 rounded-xl bg-kavach-bg/70 border border-kavach-border text-center">
                      <div className="text-kavach-muted uppercase font-semibold">
                        Learning Score
                      </div>
                      <div
                        className={`text-4xl font-black mt-1 ${
                          score >= 75
                            ? 'text-[#55D6BE]'
                            : score >= 45
                            ? 'text-[#E9B949]'
                            : 'text-[#FF5C67]'
                        }`}
                      >
                        {score}/100
                      </div>
                      <div className="text-kavach-muted mt-1">
                        Safe choices: {safeCount} · Risky choices: {riskyCount}
                      </div>
                    </div>

                    <div>
                      <div className="font-bold uppercase text-[#E9B949] mb-1.5">
                        Manipulation Tactics Used
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeScenario.tacticsUsed.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md bg-white/5 border border-kavach-border"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-bold uppercase text-[#FF5C67] mb-1.5">
                        Key Warning Signs to Spot
                      </div>
                      <ul className="space-y-1.5">
                        {activeScenario.redFlags.map((rf) => (
                          <li key={rf} className="flex items-start gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-[#FF5C67] shrink-0 mt-0.5" />
                            <span>{rf}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-[#55D6BE]/10 border border-[#55D6BE]/30">
                      <div className="font-bold text-[#55D6BE] flex items-center gap-1.5 mb-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Ideal Protective Response
                      </div>
                      <p>{activeScenario.idealResponse}</p>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}
    </div>
  );
};
