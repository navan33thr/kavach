import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ScanSearch,
  Upload,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Download,
  Sparkles,
  Info,
  CheckSquare,
  Square,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';
import { SCAM_EXAMPLES } from '../data/demoData';
import { scanMessageApi } from '../services/api';
import type { ScamAnalysisResult } from '../types/kavach';
import { RiskMeter } from '../components/RiskMeter';
import { RiskBadge } from '../components/RiskBadge';

const SOURCE_TYPES = [
  { id: 'message', label: 'SMS / Text' },
  { id: 'whatsapp', label: 'WhatsApp Chat' },
  { id: 'digital_arrest', label: 'Digital Arrest Warning' },
  { id: 'bank_notification', label: 'Bank Notification' },
  { id: 'job_offer', label: 'Job Offer' },
  { id: 'email', label: 'Suspicious Email' },
];

export const ScamScannerPage: React.FC = () => {
  const {
    addScanRecord,
    setActiveTab,
    settings,
    demoLaunch,
    clearDemoLaunch,
  } = useKavach();

  const [text, setText] = useState('');
  const [sourceType, setSourceType] = useState('message');
  const [language, setLanguage] = useState<string>(settings.language || 'en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScamAnalysisResult | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  const runAnalysis = async (inputText: string, inputSource: string) => {
    setError(null);
    setLoading(true);
    setCheckedSteps([]);
    try {
      const data = await scanMessageApi({
        text: inputText,
        sourceType: inputSource,
        language,
      });
      setResult(data);
      addScanRecord({
        type: 'Message',
        title: inputText.slice(0, 62) + (inputText.length > 62 ? '...' : ''),
        category: data.scamCategory,
        riskScore: data.riskScore,
        classification: data.classification,
        summary: data.summary,
        rawInput: inputText,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete scan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (demoLaunch && demoLaunch.id === 'digital-arrest' && demoLaunch.targetTab === 'scanner') {
      const example = SCAM_EXAMPLES[0];
      setText(example.text);
      setSourceType(example.sourceType);
      clearDemoLaunch();
      if (demoLaunch.autoRun) {
        runAnalysis(example.text, example.sourceType);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoLaunch]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      setError('Please upload a .txt file smaller than 200 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setText(content);
      setError(null);
    };
    reader.readAsText(file);
  };

  // Highlight exact suspicious phrases inside original text
  const highlightedTextNodes = useMemo(() => {
    if (!result || !result.suspiciousPhrases?.length || !text) {
      return <span>{text}</span>;
    }
    const phrases = result.suspiciousPhrases
      .map((p) => p.phrase)
      .filter((p) => p && p.length >= 3);
    if (!phrases.length) return <span>{text}</span>;

    const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const matched = result.suspiciousPhrases.find(
        (sp) => sp.phrase.toLowerCase() === part.toLowerCase()
      );
      if (matched) {
        return (
          <mark
            key={idx}
            title={`${matched.category}: ${matched.reason}`}
            className="px-1 py-0.5 rounded bg-[#FF5C67]/25 text-[#FF8A92] border-b-2 border-[#FF5C67] font-medium"
          >
            {part}
          </mark>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  }, [result, text]);

  const downloadEvidencePack = () => {
    if (!result) return;
    const report = [
      'KAVACH — ONE-CLICK EVIDENCE PACK',
      `Generated: ${new Date().toISOString()}`,
      `Analysis Mode: ${result.mode === 'live_ai' ? 'Live Gemini AI' : 'Demo Pattern Engine'}`,
      `Source Type: ${result.sourceType}`,
      `Risk Score: ${result.riskScore}/100 (${result.classification})`,
      `Scam Category: ${result.scamCategory}`,
      '',
      '--- ANALYSED MESSAGE ---',
      text,
      '',
      '--- AI EXPLANATION ---',
      result.summary,
      '',
      '--- DETECTED INDICATORS ---',
      ...result.indicators.map((i) => `- [${i.severity}] ${i.name}: ${i.explanation}`),
      '',
      '--- RECOMMENDED ACTIONS ---',
      ...result.recommendedActions.map((a, idx) => `${idx + 1}. ${a}`),
      '',
      'Note: Report cybercrime in India at https://cybercrime.gov.in or dial 1930.',
    ].join('\n');

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kavach-evidence-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">AI Scam Scanner</h1>
          <p className="text-sm text-kavach-muted">
            Paste any suspicious SMS, WhatsApp chat, email, job offer, or digital arrest threat. KAVACH explains <strong>why</strong> it is risky.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="scanner-lang" className="text-xs text-kavach-muted font-medium">Summary Language:</label>
          <select
            id="scanner-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-kavach-card border border-kavach-border text-xs font-semibold"
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="ta">Tamil (தமிழ்)</option>
            <option value="te">Telugu (తెలుగు)</option>
          </select>
        </div>
      </div>

      {/* Input Card */}
      <div className="kavach-card p-5 md:p-6 space-y-4">
        {/* Source Type Selector */}
        <div className="flex flex-wrap gap-2">
          {SOURCE_TYPES.map((st) => (
            <button
              key={st.id}
              onClick={() => setSourceType(st.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                sourceType === st.id
                  ? 'bg-[#E9B949]/15 border-[#E9B949]/50 text-[#E9B949]'
                  : 'border-kavach-border text-kavach-muted hover:text-kavach-text hover:bg-white/5'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Example Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-kavach-muted">Test Examples:</span>
          {SCAM_EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              onClick={() => {
                setText(ex.text);
                setSourceType(ex.sourceType);
                setError(null);
              }}
              className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-kavach-border hover:border-[#55D6BE]/50 hover:text-[#55D6BE] transition"
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* Textarea */}
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            aria-label="Suspicious message or conversation to analyse"
            placeholder="Paste the suspicious message, WhatsApp conversation, job offer, or digital arrest notice here..."
            className="w-full rounded-xl bg-kavach-bg/80 border border-kavach-border p-4 text-sm leading-relaxed focus:outline-none focus:border-[#E9B949]/60 transition resize-y"
          />
          {loading && (
            <div aria-live="polite" className="absolute inset-0 rounded-xl bg-[#080D18]/80 backdrop-blur-[2px] flex flex-col items-center justify-center overflow-hidden">
              <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#E9B949] to-transparent animate-scan absolute top-0" />
              <ScanSearch className="w-8 h-8 text-[#E9B949] animate-pulse mb-2" />
              <span className="text-sm font-semibold text-[#F5F7FA]">
                Scanning psychological triggers, urgency & fraud vectors...
              </span>
            </div>
          )}
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-[#FF5C67]/15 border border-[#FF5C67]/40 text-xs text-[#FF5C67] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-kavach-border text-xs font-semibold text-kavach-muted hover:text-kavach-text hover:bg-white/5 cursor-pointer transition">
            <Upload className="w-4 h-4" />
            <span>Upload .TXT File</span>
            <input type="file" accept=".txt,text/plain" onChange={handleFileUpload} className="hidden" />
          </label>

          <div className="flex items-center gap-2">
            {text && (
              <button
                onClick={() => {
                  setText('');
                  setResult(null);
                  setError(null);
                }}
                className="px-3.5 py-2.5 rounded-xl border border-kavach-border text-xs font-semibold text-kavach-muted hover:text-kavach-text transition"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => runAnalysis(text, sourceType)}
              disabled={loading || text.trim().length < 4}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E9B949] text-[#080D18] font-bold text-sm shadow-glow hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed transition"
            >
              <ScanSearch className="w-4 h-4" />
              <span>{loading ? 'Analysing...' : 'ANALYSE MESSAGE'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="kavach-card p-6 h-64 bg-white/5" />
          <div className="kavach-card p-6 h-64 lg:col-span-2 bg-white/5" />
        </div>
      )}

      {/* Results Screen */}
      {!loading && result && (
        <motion.div
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {result.demoNotice && (
            <div className="p-3.5 rounded-xl bg-[#E9B949]/12 border border-[#E9B949]/35 text-xs text-[#E9B949] flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{result.demoNotice}</span>
            </div>
          )}

          {/* Top Risk Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="kavach-card p-6 flex flex-col items-center justify-center text-center space-y-3">
              <RiskMeter
                score={result.riskScore}
                classification={result.classification}
                label="Threat Score"
                size="lg"
              />
              <RiskBadge classification={result.classification} />
              <div className="text-sm font-bold">{result.scamCategory}</div>
              <div className="text-xs text-kavach-muted">
                Confidence: <span className="font-semibold text-kavach-text">{result.confidence}</span>
              </div>
              {result.riskScore >= 60 && (
                <button
                  onClick={() => setActiveTab('panic')}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FF5C67] text-white font-bold text-xs shadow-glow-danger hover:brightness-110 transition"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Escalate to Panic Mode
                </button>
              )}
            </div>

            <div className="kavach-card p-6 lg:col-span-2 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                  <h2 className="text-lg font-bold">AI Threat Explanation</h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if ('speechSynthesis' in window) {
                          window.speechSynthesis.cancel();
                          window.speechSynthesis.speak(
                            new SpeechSynthesisUtterance(
                              `${result.classification} alert. Risk score ${result.riskScore} out of 100. ${result.summary}`
                            )
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-kavach-border text-xs font-semibold hover:border-[#E9B949]/50 hover:text-[#E9B949] transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Read Aloud
                    </button>
                    <button
                      onClick={downloadEvidencePack}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-kavach-border text-xs font-semibold hover:border-[#55D6BE]/50 hover:text-[#55D6BE] transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      One-Click Evidence Pack
                    </button>
                  </div>
                </div>
                <p className="text-sm text-kavach-text leading-relaxed">{result.summary}</p>

                {result.localizedExplanation && (
                  <div className="mt-3 p-3 rounded-xl bg-[#55D6BE]/10 border border-[#55D6BE]/25 text-xs text-kavach-text">
                    <span className="font-bold text-[#55D6BE] block mb-1">
                      Simple Language Summary:
                    </span>
                    {result.localizedExplanation}
                  </div>
                )}
              </div>

              {/* Highlighted Suspicious Sentences */}
              <div className="rounded-xl bg-kavach-bg/70 border border-kavach-border p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-kavach-muted mb-2">
                  Highlighted Suspicious Phrases
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {highlightedTextNodes}
                </p>
              </div>

              <div className="flex items-start gap-2 text-xs text-kavach-muted bg-white/[0.02] p-3 rounded-xl border border-kavach-border">
                <Info className="w-4 h-4 shrink-0 text-[#55D6BE] mt-0.5" />
                <span>
                  <strong>Limitations:</strong> {result.limitations}
                </span>
              </div>
            </div>
          </div>

          {/* Scam DNA + Threat Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Scam DNA */}
            <div className="kavach-card p-6 space-y-4">
              <div>
                <h3 className="font-bold text-base">Scam DNA — Manipulation Profile</h3>
                <p className="text-xs text-kavach-muted">
                  Psychological levers detected in this message
                </p>
              </div>
              <div className="space-y-3">
                {result.manipulationTactics.map((t) => (
                  <div key={t.tactic} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{t.tactic}</span>
                      <span className="font-mono text-kavach-muted">{t.score}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${t.score}%` }}
                        transition={{ duration: 0.7 }}
                        className="h-full rounded-full"
                        style={{
                          backgroundColor:
                            t.score >= 70
                              ? '#FF5C67'
                              : t.score >= 40
                              ? '#E9B949'
                              : '#55D6BE',
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-kavach-muted">{t.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Indicators */}
            <div className="kavach-card p-6 space-y-4">
              <div>
                <h3 className="font-bold text-base">Detected Risk Indicators</h3>
                <p className="text-xs text-kavach-muted">
                  Specific fraud patterns flagged across 10 threat dimensions
                </p>
              </div>
              <div className="space-y-3">
                {result.indicators.map((ind, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-white/[0.025] border border-kavach-border"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-sm">{ind.name}</span>
                      <RiskBadge classification={ind.severity} />
                    </div>
                    <p className="text-xs text-kavach-muted leading-relaxed">{ind.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actionable Safety Recommendations + Trust Verification Assistant */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="kavach-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#55D6BE]" />
                <h3 className="font-bold text-base">Recommended Immediate Action</h3>
              </div>
              <ul className="space-y-2.5">
                {result.recommendedActions.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#55D6BE] shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="kavach-card p-6 space-y-3">
              <h3 className="font-bold text-base">Trust Verification Assistant</h3>
              <p className="text-xs text-kavach-muted">
                Check off these independent verification steps before trusting any claim:
              </p>
              <div className="space-y-2">
                {result.verificationChecklist.map((item, idx) => {
                  const checked = checkedSteps.includes(idx);
                  return (
                    <button
                      key={idx}
                      onClick={() =>
                        setCheckedSteps((prev) =>
                          prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                        )
                      }
                      className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border text-xs transition ${
                        checked
                          ? 'bg-[#55D6BE]/10 border-[#55D6BE]/40 text-kavach-text'
                          : 'bg-white/[0.02] border-kavach-border text-kavach-muted hover:text-kavach-text'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#55D6BE] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
