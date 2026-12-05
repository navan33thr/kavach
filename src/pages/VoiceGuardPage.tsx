import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AudioLines,
  Mic,
  Square,
  Upload,
  Play,
  Pause,
  AlertTriangle,
  Info,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';
import { SAMPLE_VOICE_SCENARIOS } from '../data/demoData';
import { scanVoiceApi } from '../services/api';
import type { VoiceAnalysisResult } from '../types/kavach';
import { RiskMeter } from '../components/RiskMeter';
import { RiskBadge } from '../components/RiskBadge';

export const VoiceGuardPage: React.FC = () => {
  const { addScanRecord, demoLaunch, clearDemoLaunch, setActiveTab } = useKavach();

  const [transcript, setTranscript] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [selectedTitle, setSelectedTitle] = useState<string | undefined>(undefined);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingSample, setIsPlayingSample] = useState(false);
  const [waveformBars, setWaveformBars] = useState<number[]>(Array(36).fill(18));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VoiceAnalysisResult | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const animTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const stopAudioMeter = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (animTimerRef.current) window.clearInterval(animTimerRef.current);
      stopAudioMeter();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [audioUrl]);

  const animateBars = (active: boolean) => {
    if (animTimerRef.current) window.clearInterval(animTimerRef.current);
    if (!active) {
      stopAudioMeter();
      setWaveformBars(Array.from({ length: 36 }, (_, i) => 16 + ((i * 19) % 45)));
      return;
    }
    let phase = 0;
    animTimerRef.current = window.setInterval(() => {
      phase += 0.45;
      setWaveformBars(
        Array.from({ length: 36 }, (_, idx) =>
          Math.round(22 + Math.abs(Math.sin(phase + idx * 0.35)) * 68)
        )
      );
    }, 90);
  };

  const startLiveAudioMeter = (stream: MediaStream) => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      animateBars(true);
      return;
    }
    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      audioCtxRef.current = ctx;

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(freqData);
        const bars = Array.from({ length: 36 }, (_, i) => {
          const val = freqData[i % freqData.length] || 0;
          return Math.max(12, Math.min(96, Math.round((val / 255) * 96)));
        });
        setWaveformBars(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      animateBars(true);
    }
  };

  const runVoiceAnalysis = async (params?: {
    overrideTranscript?: string;
    overrideDuration?: number;
    overrideTitle?: string;
    overrideBlob?: Blob | null;
  }) => {
    const t = params?.overrideTranscript ?? transcript;
    const dur = params?.overrideDuration ?? durationSeconds;
    const title = params?.overrideTitle ?? selectedTitle;
    const blob = params?.overrideBlob !== undefined ? params.overrideBlob : audioBlob;

    setError(null);
    setLoading(true);
    try {
      const data = await scanVoiceApi({
        audioBlob: blob || undefined,
        transcript: t,
        durationSeconds: dur,
        scenarioTitle: title,
      });
      setResult(data);
      addScanRecord({
        type: 'Voice',
        title: title || `Voice Sample (${data.durationSeconds || dur || 10}s)`,
        category: data.manipulationIndicators[0]?.indicator || 'Voice Call Screening',
        riskScore: data.riskScore,
        classification: data.classification,
        summary: data.linguisticSummary,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Voice analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (demoLaunch && demoLaunch.id === 'family-voice' && demoLaunch.targetTab === 'voiceguard') {
      const sc = SAMPLE_VOICE_SCENARIOS[0];
      setTranscript(sc.transcript);
      setDurationSeconds(sc.durationSeconds);
      setSelectedTitle(sc.title);
      setAudioBlob(null);
      animateBars(false);
      clearDemoLaunch();
      if (demoLaunch.autoRun) {
        runVoiceAnalysis({
          overrideTranscript: sc.transcript,
          overrideDuration: sc.durationSeconds,
          overrideTitle: sc.title,
          overrideBlob: null,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoLaunch]);

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recordStartRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const secs = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
        setAudioBlob(blob);
        setDurationSeconds(secs);
        setSelectedTitle('Live Microphone Recording');
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((tr) => tr.stop());
      };

      // Optional browser SpeechRecognition for live transcript capture
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown })
          .webkitSpeechRecognition;

      if (SpeechRec) {
        try {
          const rec = new SpeechRec() as {
            continuous: boolean;
            interimResults: boolean;
            lang: string;
            onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
            start: () => void;
            stop: () => void;
          };
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-IN';
          rec.onresult = (ev) => {
            const full = Array.from(ev.results)
              .map((r) => r[0]?.transcript || '')
              .join(' ');
            setTranscript(full);
          };
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // ignore speech recognition errors
        }
      }

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      startLiveAudioMeter(stream);
    } catch {
      setError(
        'Microphone access was denied or unavailable. You can upload an audio file or load one of the sample voice scenarios below.'
      );
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsRecording(false);
    animateBars(false);
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setAudioBlob(file);
    setSelectedTitle(`Uploaded Audio: ${file.name}`);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    setAudioUrl(url);

    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      setDurationSeconds(Math.round(audio.duration) || 15);
    };
    animateBars(false);
  };

  const loadSampleScenario = (sc: (typeof SAMPLE_VOICE_SCENARIOS)[number]) => {
    setTranscript(sc.transcript);
    setDurationSeconds(sc.durationSeconds);
    setSelectedTitle(sc.title);
    setAudioBlob(null);
    setAudioUrl(null);
    setError(null);
    animateBars(false);
  };

  const toggleSpeakSample = () => {
    if (!('speechSynthesis' in window)) return;
    if (isPlayingSample) {
      window.speechSynthesis.cancel();
      setIsPlayingSample(false);
      animateBars(false);
      return;
    }
    if (!transcript.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(transcript);
    utter.rate = 1.05;
    utter.onend = () => {
      setIsPlayingSample(false);
      animateBars(false);
    };
    setIsPlayingSample(true);
    animateBars(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">VoiceGuard — AI Voice Scam Analyser</h1>
        <p className="text-sm text-kavach-muted">
          Analyse suspicious phone calls, recorded voice notes, or fictional emergency scenarios for linguistic coercion and manipulation.
        </p>
      </div>

      {/* Input & Waveform Card */}
      <div className="kavach-card p-5 md:p-6 space-y-5">
        {/* Sample Scenarios */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-kavach-muted">Sample Voice Scenarios:</span>
          {SAMPLE_VOICE_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              onClick={() => loadSampleScenario(sc)}
              className={`text-xs px-3 py-1.5 rounded-xl border transition ${
                selectedTitle === sc.title
                  ? 'bg-[#E9B949]/15 border-[#E9B949]/50 text-[#E9B949]'
                  : 'bg-white/5 border-kavach-border hover:border-[#E9B949]/40'
              }`}
            >
              {sc.category}
            </button>
          ))}
        </div>

        {/* Controls + Waveform */}
        <div className="rounded-2xl bg-kavach-bg/80 border border-kavach-border p-4 md:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#818CF8]/15 text-[#818CF8] flex items-center justify-center">
                <AudioLines className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold">
                  {selectedTitle || 'Ready for Voice Recording or Audio Upload'}
                </div>
                <div className="text-xs text-kavach-muted">
                  Duration: {durationSeconds > 0 ? `${durationSeconds}s` : '—'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF5C67]/15 border border-[#FF5C67]/40 text-[#FF5C67] text-xs font-semibold hover:bg-[#FF5C67] hover:text-white transition"
                >
                  <Mic className="w-3.5 h-3.5" />
                  Record Voice
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF5C67] text-white text-xs font-bold animate-pulse"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Stop Recording
                </button>
              )}

              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-kavach-border text-xs font-semibold text-kavach-muted hover:text-kavach-text hover:bg-white/5 cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                Upload Audio
                <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
              </label>

              {transcript && !audioUrl && (
                <button
                  onClick={toggleSpeakSample}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-kavach-border text-xs font-semibold hover:border-[#55D6BE]/50 transition"
                >
                  {isPlayingSample ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#E9B949]" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#55D6BE]" />
                      Play Scenario Voice
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Animated Waveform Visualization */}
          <div className="h-16 flex items-center justify-between gap-1 px-2">
            {waveformBars.map((height, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-full transition-all duration-150"
                style={{
                  height: `${height}%`,
                  backgroundColor: isRecording
                    ? '#FF5C67'
                    : isPlayingSample
                    ? '#55D6BE'
                    : '#E9B949',
                  opacity: isRecording || isPlayingSample ? 0.95 : 0.45,
                }}
              />
            ))}
          </div>

          {audioUrl && (
            <audio controls src={audioUrl} className="w-full h-9" />
          )}
        </div>

        {/* Speech Transcript */}
        <div>
          <label htmlFor="voice-transcript" className="block text-xs font-bold uppercase tracking-wider text-kavach-muted mb-2">
            Speech Transcript (Auto-captured or Editable)
          </label>
          <textarea
            id="voice-transcript"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={4}
            placeholder="Record a voice sample, select a fictional sample above, or paste/edit the call transcript..."
            className="w-full rounded-xl bg-kavach-bg/80 border border-kavach-border p-3.5 text-sm leading-relaxed focus:outline-none focus:border-[#E9B949]/60"
          />
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-[#FF5C67]/15 border border-[#FF5C67]/40 text-xs text-[#FF5C67] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={() => runVoiceAnalysis()}
            disabled={loading || (!transcript.trim() && !audioBlob)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E9B949] text-[#080D18] font-bold text-sm shadow-glow hover:brightness-110 disabled:opacity-45 transition"
          >
            <AudioLines className="w-4 h-4" />
            <span>{loading ? 'Analysing Call...' : 'ANALYSE VOICE SAMPLE'}</span>
          </button>
        </div>
      </div>

      {/* Voice Analysis Output */}
      {!loading && result && (
        <motion.div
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="kavach-card p-6 flex flex-col items-center justify-center text-center space-y-3">
              <RiskMeter
                score={result.riskScore}
                classification={result.classification}
                label="Call Risk"
                size="lg"
              />
              <RiskBadge classification={result.classification} />
              <div className="text-xs text-kavach-muted">
                Audio Duration: {result.durationSeconds}s
              </div>
              {result.riskScore >= 60 && (
                <button
                  onClick={() => setActiveTab('panic')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FF5C67] text-white font-bold text-xs shadow-glow-danger"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Open Panic Mode
                </button>
              )}
            </div>

            <div className="kavach-card p-6 lg:col-span-2 space-y-4">
              <h2 className="text-lg font-bold">Linguistic & Coercion Summary</h2>
              <p className="text-sm leading-relaxed">{result.linguisticSummary}</p>

              {/* Explicit Deepfake vs Linguistic Separation */}
              <div className="p-4 rounded-xl bg-[#818CF8]/10 border border-[#818CF8]/30 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#A5B4FC]">
                    Synthetic Voice / Deepfake Assessment
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-black/30 text-[#A5B4FC]">
                    {result.syntheticVoiceAssessment.status}
                  </span>
                </div>
                <p className="text-xs text-kavach-muted leading-relaxed">
                  {result.syntheticVoiceAssessment.note}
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="kavach-card p-6 space-y-3">
              <h3 className="font-bold text-base">Suspicious Spoken Statements</h3>
              {result.suspiciousStatements.length === 0 ? (
                <p className="text-xs text-kavach-muted">No exact high-risk phrases isolated.</p>
              ) : (
                <div className="space-y-2.5">
                  {result.suspiciousStatements.map((s, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-[#FF5C67]/10 border border-[#FF5C67]/25"
                    >
                      <div className="text-sm font-semibold text-[#FF8A92]">“{s.quote}”</div>
                      <div className="text-xs text-kavach-muted mt-1">{s.concern}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="kavach-card p-6 space-y-3">
              <h3 className="font-bold text-base">Recommended Next Steps</h3>
              <ul className="space-y-2.5">
                {result.recommendedNextSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#55D6BE] shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
