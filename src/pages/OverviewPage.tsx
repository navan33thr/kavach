import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ScanSearch,
  ShieldAlert,
  Link2,
  AudioLines,
  GraduationCap,
  ArrowUpRight,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Play,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { useKavach } from '../context/KavachContext';
import { DAILY_CYBER_TIPS, THREAT_INTELLIGENCE_CHART_DATA } from '../data/demoData';
import { RiskBadge } from '../components/RiskBadge';
import { RiskMeter } from '../components/RiskMeter';

export const OverviewPage: React.FC = () => {
  const {
    scanHistory,
    trustedContacts,
    setActiveTab,
    settings,
    setDemoModalOpen,
    apiHealth,
  } = useKavach();

  const [tipIndex, setTipIndex] = useState(0);

  const stats = useMemo(() => {
    const total = scanHistory.length;
    const suspicious = scanHistory.filter((s) => s.riskScore >= 28).length;
    const highRisk = scanHistory.filter((s) => s.riskScore >= 65).length;
    const reported = scanHistory.filter((s) => s.reported).length;
    const hasSamples = scanHistory.some((s) => s.isSampleData);
    return { total, suspicious, highRisk, reported, hasSamples };
  }, [scanHistory]);

  // Meaningful protection score based on configured safety layers
  const protectionScore = useMemo(() => {
    let score = 62;
    if (trustedContacts.some((c) => c.notifyOnPanic)) score += 14;
    if (settings.highRiskAlerts) score += 8;
    if (apiHealth.reachable) score += 8;
    if (stats.reported > 0) score += 4;
    return Math.min(98, score);
  }, [trustedContacts, settings.highRiskAlerts, apiHealth.reachable, stats.reported]);

  const currentTip = DAILY_CYBER_TIPS[tipIndex % DAILY_CYBER_TIPS.length];

  return (
    <div className="space-y-6">
      {/* Hero Command Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-[#E9B949]/25 bg-gradient-to-br from-[#141F30] via-[#101827] to-[#0B1220] p-6 md:p-8 shadow-xl"
      >
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#E9B949]/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-24 w-72 h-72 rounded-full bg-[#55D6BE]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#55D6BE]/12 border border-[#55D6BE]/30 text-[#55D6BE] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                ACTIVE SHIELD · Welcome back, {settings.userName}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              KAVACH — Think Before You Trust.
            </h1>
            <p className="text-sm sm:text-base text-[#929FB2] leading-relaxed">
              Your AI-powered personal fraud bodyguard.{' '}
              <span className="text-[#F5F7FA] font-medium">
                “Scams are becoming smarter. Your protection should too.”
              </span>{' '}
              Stop digital arrest coercion, fake KYC links, and voice impersonation before money leaves your account.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setActiveTab('scanner')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E9B949] text-[#080D18] font-bold text-sm shadow-glow hover:brightness-110 transition"
              >
                <ScanSearch className="w-4 h-4" />
                SCAN A THREAT
              </button>

              <button
                onClick={() => setActiveTab('panic')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF5C67] text-white font-bold text-sm shadow-glow-danger hover:brightness-110 transition"
              >
                <ShieldAlert className="w-4 h-4" />
                ACTIVATE PANIC MODE
              </button>

              <button
                onClick={() => setDemoModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-[#F5F7FA] font-semibold text-sm hover:bg-white/10 transition"
              >
                <Play className="w-4 h-4 text-[#E9B949]" />
                Try 3 Judge Demos
              </button>
            </div>
          </div>

          {/* Circular Security Health Indicator */}
          <div className="shrink-0 flex flex-col items-center justify-center rounded-2xl bg-[#080D18]/65 border border-white/10 p-5 min-w-[220px]">
            <RiskMeter
              score={protectionScore}
              classification="Safe"
              label="Shield Readiness"
              size="md"
            />
            <div className="mt-2 text-center">
              <div className="text-xs font-semibold text-[#55D6BE]">
                {trustedContacts.filter((c) => c.notifyOnPanic).length} Trusted Contacts Armed
              </div>
              <div className="text-[11px] text-[#929FB2] mt-0.5">
                Based on active alerts & family circle
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Sample Data Notice */}
      {stats.hasSamples && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#E9B949]/10 border border-[#E9B949]/25 text-xs text-[#E9B949]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Dashboard charts and pre-seeded entries include clearly labelled{' '}
              <strong>Sample Demo Data</strong>. Any scans you run are added live.
            </span>
          </div>
          <button
            onClick={() => setActiveTab('settings')}
            className="underline font-semibold hover:opacity-80"
          >
            Manage History
          </button>
        </div>
      )}

      {/* Security Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Scans Performed',
            value: stats.total,
            sub: 'Messages, URLs & Voice',
            icon: Activity,
            accent: '#55D6BE',
          },
          {
            label: 'Suspicious Threats Detected',
            value: stats.suspicious,
            sub: 'Flagged for caution',
            icon: AlertTriangle,
            accent: '#E9B949',
          },
          {
            label: 'High-Risk Incidents',
            value: stats.highRisk,
            sub: 'Critical / High Risk score ≥ 65',
            icon: ShieldAlert,
            accent: '#FF5C67',
          },
          {
            label: 'Threats Reported',
            value: stats.reported,
            sub: 'Prepared for 1930 / Chakshu',
            icon: CheckCircle2,
            accent: '#55D6BE',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="kavach-card p-5 hover:border-white/20"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-kavach-muted">{card.label}</span>
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${card.accent}1A`, color: card.accent }}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold tracking-tight">{card.value}</div>
              <div className="text-xs text-kavach-muted mt-1">{card.sub}</div>
            </motion.div>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-kavach-muted mb-3">
          Quick Protection Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            {
              title: 'Scan a Message',
              desc: 'SMS, WhatsApp, job or arrest notice',
              icon: ScanSearch,
              tab: 'scanner' as const,
              color: '#E9B949',
            },
            {
              title: 'Check a Website',
              desc: 'SSRF-safe URL & domain inspector',
              icon: Link2,
              tab: 'links' as const,
              color: '#55D6BE',
            },
            {
              title: 'Analyse Voice Call',
              desc: 'Upload, record or test call audio',
              icon: AudioLines,
              tab: 'voiceguard' as const,
              color: '#818CF8',
            },
            {
              title: 'Activate Panic Mode',
              desc: 'Step-by-step live scam response',
              icon: ShieldAlert,
              tab: 'panic' as const,
              color: '#FF5C67',
            },
            {
              title: 'Learn About a Scam',
              desc: 'Interactive simulator & threat guide',
              icon: GraduationCap,
              tab: 'simulator' as const,
              color: '#55D6BE',
            },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.title}
                onClick={() => setActiveTab(qa.tab)}
                className="kavach-card p-4 text-left hover:border-[#E9B949]/45 group flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${qa.color}1F`, color: qa.color }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-kavach-muted group-hover:text-[#E9B949] transition" />
                </div>
                <div>
                  <div className="font-bold text-sm">{qa.title}</div>
                  <div className="text-xs text-kavach-muted mt-0.5">{qa.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Threat Intelligence Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="kavach-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base">Weekly Threat Telemetry (Sample Trend)</h3>
              <p className="text-xs text-kavach-muted">
                Daily detected scam patterns vs user-blocked attempts
              </p>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-kavach-border text-kavach-muted">
              Sample Data
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={THREAT_INTELLIGENCE_CHART_DATA.dailyThreats}>
                <defs>
                  <linearGradient id="gradDetected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E9B949" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#E9B949" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradBlocked" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#55D6BE" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#55D6BE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,159,178,0.12)" />
                <XAxis dataKey="day" stroke="#929FB2" fontSize={12} />
                <YAxis stroke="#929FB2" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101827',
                    borderColor: 'rgba(146,159,178,0.2)',
                    borderRadius: '12px',
                    color: '#F5F7FA',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="detected"
                  name="Detected"
                  stroke="#E9B949"
                  strokeWidth={2}
                  fill="url(#gradDetected)"
                />
                <Area
                  type="monotone"
                  dataKey="blocked"
                  name="Stopped Early"
                  stroke="#55D6BE"
                  strokeWidth={2}
                  fill="url(#gradBlocked)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kavach-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base">Scam Categories</h3>
              <p className="text-xs text-kavach-muted">Active threat vectors (Sample)</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={THREAT_INTELLIGENCE_CHART_DATA.categoryBreakdown}
                layout="vertical"
                margin={{ left: 8, right: 12 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,159,178,0.1)" />
                <XAxis type="number" stroke="#929FB2" fontSize={11} />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#929FB2"
                  fontSize={11}
                  width={90}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101827',
                    borderColor: 'rgba(146,159,178,0.2)',
                    borderRadius: '12px',
                    color: '#F5F7FA',
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {THREAT_INTELLIGENCE_CHART_DATA.categoryBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Recent Activity + Daily Cyber Awareness */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="kavach-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base">Recent Security Activity</h3>
              <p className="text-xs text-kavach-muted">Latest message, link, and voice inspections</p>
            </div>
            <button
              onClick={() => setActiveTab('reports')}
              className="text-xs font-semibold text-[#E9B949] hover:underline"
            >
              View Full Reports →
            </button>
          </div>

          {scanHistory.length === 0 ? (
            <div className="py-10 text-center text-sm text-kavach-muted">
              No scan activity yet. Try scanning a message or launching one of the 3 Demo scenarios.
            </div>
          ) : (
            <div className="space-y-2.5">
              {scanHistory.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-white/[0.025] border border-kavach-border hover:border-white/20 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-white/5 text-kavach-muted">
                        {item.type}
                      </span>
                      <span className="font-semibold text-sm truncate max-w-md">
                        {item.title}
                      </span>
                      {item.isSampleData && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E9B949]/10 text-[#E9B949] font-medium">
                          Sample
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-kavach-muted mt-1 truncate">
                      {item.category} · {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <RiskBadge classification={item.classification} score={item.riskScore} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Daily Cyber Awareness */}
        {settings.dailyAwarenessTip && (
          <div className="kavach-card p-5 flex flex-col justify-between border-[#55D6BE]/25 bg-gradient-to-b from-[#141F30] to-[#0F1827]">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#55D6BE]/15 text-[#55D6BE]">
                  Daily Cyber Awareness
                </span>
                <button
                  onClick={() => setTipIndex((i) => i + 1)}
                  className="p-1.5 rounded-lg text-kavach-muted hover:text-kavach-text hover:bg-white/5 transition"
                  title="Next awareness tip"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs font-semibold text-[#E9B949] mb-1">
                {currentTip.tag}
              </div>
              <h3 className="font-bold text-lg text-white mb-2">{currentTip.title}</h3>
              <p className="text-sm text-[#929FB2] leading-relaxed">{currentTip.tip}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-kavach-border flex items-center justify-between">
              <button
                onClick={() => setActiveTab('intelligence')}
                className="text-xs font-semibold text-[#55D6BE] hover:underline"
              >
                Explore 10 Scam Patterns →
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className="text-xs font-semibold text-kavach-muted hover:text-kavach-text"
              >
                Ask KAVACH AI
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
