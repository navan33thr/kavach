import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldAlert, Mic, Link2, Sparkles, ArrowRight } from 'lucide-react';
import { useKavach } from '../context/KavachContext';

const SCENARIOS = [
  {
    id: 'digital-arrest' as const,
    tag: 'SCENARIO 1 · DIGITAL ARREST',
    title: 'Fake CBI / Cyber Police Video Interrogation',
    description:
      'A fictional police impersonation message demanding an immediate ₹48,500 RBI verification transfer while forbidding you from telling family.',
    highlights: ['Authority impersonation', 'Artificial urgency', 'Isolation tactics', 'Panic Mode handoff'],
    icon: ShieldAlert,
    accent: '#FF5C67',
    cta: 'Launch in Scam Scanner',
  },
  {
    id: 'family-voice' as const,
    tag: 'SCENARIO 2 · FAMILY VOICE SCAM',
    title: 'Urgent Hospital Transfer Voice Call',
    description:
      'A fictional emergency voice scenario claiming a relative met with a highway accident and needs ₹35,000 via UPI before calling anyone else.',
    highlights: ['Synthesized audio playback', 'Waveform & transcription', 'Emotional override cues', 'Honest deepfake limits'],
    icon: Mic,
    accent: '#E9B949',
    cta: 'Launch in VoiceGuard',
  },
  {
    id: 'fake-kyc' as const,
    tag: 'SCENARIO 3 · FAKE BANK KYC',
    title: 'Lookalike SBI KYC Verification URL',
    description:
      'Inspect a realistic phishing URL mimicking an Indian bank KYC update portal with risky TLD, brand spoofing, and SSRF-safe server verification.',
    highlights: ['Typosquatting check', 'HTTPS myth-busting', 'Domain anatomy panel', 'SSRF-safe probe'],
    icon: Link2,
    accent: '#55D6BE',
    cta: 'Launch in Link Inspector',
  },
];

export const DemoLauncherModal: React.FC = () => {
  const { isDemoModalOpen, setDemoModalOpen, launchDemoScenario } = useKavach();

  useEffect(() => {
    if (!isDemoModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDemoModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDemoModalOpen, setDemoModalOpen]);

  return (
    <AnimatePresence>
      {isDemoModalOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setDemoModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="kavach-card max-w-4xl w-full p-6 md:p-8 shadow-2xl border-[#E9B949]/30 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9B949]/15 text-[#E9B949] text-xs font-semibold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  INTERACTIVE JUDGE & USER DEMO
                </div>
                <h2 id="demo-modal-title" className="text-2xl font-bold text-kavach-text">
                  Experience KAVACH Against Real-World Scam Patterns
                </h2>
                <p className="text-sm text-kavach-muted mt-1">
                  Pick a preloaded fictional scenario to see live threat detection, manipulation breakdown, and Panic Mode protection end-to-end.
                </p>
              </div>
              <button
                onClick={() => setDemoModalOpen(false)}
                className="p-2 rounded-xl hover:bg-white/10 text-kavach-muted hover:text-kavach-text transition"
                aria-label="Close demo launcher"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SCENARIOS.map((sc) => {
                const Icon = sc.icon;
                return (
                  <div
                    key={sc.id}
                    className="rounded-2xl border border-kavach-border bg-kavach-secondary/70 p-5 flex flex-col justify-between hover:border-[#E9B949]/40 transition"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="text-[11px] font-bold tracking-wider uppercase"
                          style={{ color: sc.accent }}
                        >
                          {sc.tag}
                        </span>
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${sc.accent}20`, color: sc.accent }}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                      <h3 className="font-bold text-base text-kavach-text mb-2">{sc.title}</h3>
                      <p className="text-xs text-kavach-muted leading-relaxed mb-4">
                        {sc.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {sc.highlights.map((h) => (
                          <span
                            key={h}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border border-kavach-border text-kavach-muted"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => launchDemoScenario(sc.id)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-sm text-[#080D18] transition hover:brightness-110"
                      style={{ backgroundColor: sc.accent }}
                    >
                      {sc.cta}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
