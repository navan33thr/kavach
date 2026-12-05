import React, { useRef, useState } from 'react';
import {
  MessageSquareHeart,
  Send,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  User,
  Bot,
  ArrowRight,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';
import { sendChatApi } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  demoNotice?: string;
  suggestedAction?: string | null;
  inlineAssessment?: {
    riskScore: number;
    classification: string;
    scamCategory: string;
  } | null;
}

const SUGGESTED_PROMPTS = [
  'Someone is threatening me with digital arrest. What should I do?',
  'How do I identify a fake police or CBI call?',
  'Can someone steal money if I only share an OTP?',
  'I received a suspicious Telegram job offer.',
  'My relative is calling from an unknown number for emergency money.',
  'How do I report a cybercrime in India?',
];

export const AiChatPage: React.FC = () => {
  const { settings, setActiveTab } = useKavach();
  const [language, setLanguage] = useState(settings.language || 'en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        'Hello! I am **KAVACH AI**, your calm personal fraud bodyguard. If someone is pressuring you, threatening you, or you received a strange message or link, you can talk to me safely here—I will never judge or blame you. Paste a message or ask any question below.',
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

    try {
      const res = await sendChatApi({
        message: clean,
        history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        language,
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        demoNotice: res.demoNotice,
        suggestedAction: res.suggestedAction,
        inlineAssessment: res.inlineAssessment,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `I could not reach the KAVACH assistant right now (${
            err instanceof Error ? err.message : 'network error'
          }). If you are in an active scam right now, please open **Panic Mode** immediately or dial **1930**.`,
          suggestedAction: 'panic_mode',
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  const renderActionButton = (action?: string | null) => {
    if (!action) return null;
    const map: Record<string, { label: string; tab: 'panic' | 'links' | 'scanner' | 'voiceguard'; danger?: boolean }> = {
      panic_mode: { label: 'Open Panic Mode Now', tab: 'panic', danger: true },
      link_inspector: { label: 'Check Link in Link Inspector', tab: 'links' },
      scam_scanner: { label: 'Run Deep Scam Scanner', tab: 'scanner' },
      voiceguard: { label: 'Analyse Call in VoiceGuard', tab: 'voiceguard' },
    };
    const cfg = map[action];
    if (!cfg) return null;

    return (
      <button
        onClick={() => setActiveTab(cfg.tab)}
        className={`mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
          cfg.danger
            ? 'bg-[#FF5C67] text-white shadow-glow-danger'
            : 'bg-[#E9B949]/15 border border-[#E9B949]/40 text-[#E9B949] hover:bg-[#E9B949]/25'
        }`}
      >
        <span>{cfg.label}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <MessageSquareHeart className="w-6 h-6 text-[#55D6BE]" />
            KAVACH AI — Calm Fraud Companion
          </h1>
          <p className="text-sm text-kavach-muted">
            Ask questions, paste suspicious messages, or get calm emergency guidance anytime.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="chat-lang" className="text-xs text-kavach-muted">Reply Language:</label>
          <select
            id="chat-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'ta' | 'te')}
            className="px-3 py-1.5 rounded-xl bg-kavach-card border border-kavach-border text-xs font-semibold"
          >
            <option value="en">Simple English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="ta">Tamil (தமிழ்)</option>
            <option value="te">Telugu (తెలుగు)</option>
          </select>
        </div>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => sendMessage(p)}
            className="text-xs px-3 py-1.5 rounded-xl bg-white/5 border border-kavach-border hover:border-[#55D6BE]/50 hover:text-[#55D6BE] transition text-left"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="kavach-card flex flex-col h-[65vh] min-h-[420px] max-h-[600px]">
        <div className="px-5 py-3 border-b border-kavach-border flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#55D6BE] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Judgment-Free Guidance · Paste messages directly to auto-screen
          </div>
          <button
            onClick={() => setActiveTab('panic')}
            className="inline-flex items-center gap-1 text-[#FF5C67] font-bold hover:underline"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Emergency Panic Mode
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${
                m.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  m.role === 'user'
                    ? 'bg-[#E9B949] text-[#080D18]'
                    : 'bg-[#55D6BE]/15 text-[#55D6BE] border border-[#55D6BE]/30'
                }`}
              >
                {m.role === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#E9B949]/15 border border-[#E9B949]/30'
                    : 'bg-kavach-secondary/90 border border-kavach-border'
                }`}
              >
                {m.inlineAssessment && (
                  <div className="mb-2.5 pb-2 border-b border-kavach-border flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase text-kavach-muted">
                      Inline Message Check:
                    </span>
                    <RiskBadge
                      classification={m.inlineAssessment.classification}
                      score={m.inlineAssessment.riskScore}
                    />
                    <span className="text-xs text-kavach-muted">
                      ({m.inlineAssessment.scamCategory})
                    </span>
                  </div>
                )}

                <div className="whitespace-pre-wrap">{m.content}</div>

                {m.demoNotice && (
                  <div className="mt-2 pt-2 border-t border-kavach-border text-[11px] text-[#E9B949] flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>{m.demoNotice}</span>
                  </div>
                )}

                {renderActionButton(m.suggestedAction)}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#55D6BE]/15 text-[#55D6BE] flex items-center justify-center">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-kavach-secondary/90 border border-kavach-border text-xs text-kavach-muted">
                KAVACH AI is preparing calm guidance...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 md:p-4 border-t border-kavach-border flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Message to KAVACH AI"
            placeholder="Ask a question or paste a suspicious message..."
            className="flex-1 px-4 py-3 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm focus:outline-none focus:border-[#55D6BE]/60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#55D6BE] text-[#080D18] font-bold text-sm hover:brightness-110 disabled:opacity-45 transition"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
