import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Link2,
  ShieldAlert,
  Lock,
  Unlock,
  Globe,
  AlertTriangle,
  CheckCircle2,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';
import { inspectUrlApi } from '../services/api';
import type { LinkInspectionResult } from '../types/kavach';
import { RiskMeter } from '../components/RiskMeter';
import { RiskBadge } from '../components/RiskBadge';

const TEST_URLS = [
  { label: 'Fake SBI KYC', url: 'https://sbi-kyc-update-verify.xyz/pan-otp?token=8391' },
  { label: 'Shortened Link', url: 'https://bit.ly/3xDemoVerify' },
  { label: 'Fake Courier Fee', url: 'http://indiapost-track-confirm.top/pay' },
  { label: 'Official Income Tax', url: 'https://www.incometax.gov.in' },
  { label: 'SSRF Guard Test (Localhost)', url: 'http://127.0.0.1:8080/admin' },
];

export const LinkInspectorPage: React.FC = () => {
  const { addScanRecord, demoLaunch, clearDemoLaunch, setActiveTab } = useKavach();
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LinkInspectionResult | null>(null);

  const runInspection = async (target: string) => {
    setError(null);
    setLoading(true);
    try {
      const data = await inspectUrlApi(target);
      setResult(data);
      addScanRecord({
        type: 'URL',
        title: data.domainInfo.hostname,
        category: data.anomalies[0]?.type || 'URL Structural Inspection',
        riskScore: data.riskScore,
        classification: data.classification,
        summary: data.summary,
        rawInput: data.url,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to inspect URL.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (demoLaunch && demoLaunch.id === 'fake-kyc' && demoLaunch.targetTab === 'links') {
      const sample = TEST_URLS[0].url;
      setUrlInput(sample);
      clearDemoLaunch();
      if (demoLaunch.autoRun) {
        runInspection(sample);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoLaunch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Link Inspector</h1>
        <p className="text-sm text-kavach-muted">
          Safely inspect suspicious URLs without opening them in your browser. Server-side checks include SSRF private-IP blocking, no auto-redirects, and brand-spoofing detection.
        </p>
      </div>

      {/* HTTPS Myth-Buster Banner */}
      <div className="p-4 rounded-2xl bg-[#E9B949]/10 border border-[#E9B949]/30 flex items-start gap-3 text-xs">
        <Lock className="w-4 h-4 text-[#E9B949] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[#E9B949]">Important Security Fact:</strong> Seeing a padlock icon or{' '}
          <code className="px-1 py-0.5 rounded bg-black/30">https://</code> only means traffic is encrypted—it{' '}
          <strong>never</strong> proves a website is legitimate. Scammers routinely deploy free HTTPS certificates on phishing domains.
        </div>
      </div>

      {/* URL Input */}
      <div className="kavach-card p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-kavach-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && urlInput.trim() && runInspection(urlInput)}
              aria-label="Suspicious URL to inspect"
              placeholder="Paste suspicious link (e.g. https://sbi-kyc-update.xyz/login)"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm font-mono focus:outline-none focus:border-[#55D6BE]/60 transition"
            />
          </div>
          <button
            onClick={() => runInspection(urlInput)}
            disabled={loading || !urlInput.trim()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#55D6BE] text-[#080D18] font-bold text-sm hover:brightness-110 disabled:opacity-45 transition shrink-0"
          >
            <Globe className="w-4 h-4" />
            <span>{loading ? 'Inspecting Safely...' : 'INSPECT URL'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-kavach-muted">Try Sample URLs:</span>
          {TEST_URLS.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setUrlInput(item.url);
                setError(null);
              }}
              className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-kavach-border hover:border-[#55D6BE]/50 hover:text-[#55D6BE] transition"
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-[#FF5C67]/15 border border-[#FF5C67]/40 text-xs text-[#FF5C67] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Results */}
      {!loading && result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="kavach-card p-6 flex flex-col items-center justify-center text-center space-y-3">
              <RiskMeter
                score={result.riskScore}
                classification={result.classification}
                label="URL Risk"
                size="lg"
              />
              <RiskBadge classification={result.classification} />
              <div className="text-xs font-mono text-kavach-muted break-all px-2">
                {result.domainInfo.hostname}
              </div>
              {result.riskScore >= 60 && (
                <button
                  onClick={() => setActiveTab('panic')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FF5C67] text-white font-bold text-xs shadow-glow-danger hover:brightness-110 transition"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Already Clicked? Open Panic Mode
                </button>
              )}
            </div>

            {/* Visual Domain Anatomy Panel */}
            <div className="kavach-card p-6 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-lg font-bold">Visual Domain Anatomy & Server Check</h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    result.domainInfo.isHttps
                      ? 'bg-white/5 text-[#E9B949] border border-[#E9B949]/30'
                      : 'bg-[#FF5C67]/15 text-[#FF5C67] border border-[#FF5C67]/30'
                  }`}
                >
                  {result.domainInfo.isHttps ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                  {result.domainInfo.scheme.toUpperCase()} (Encryption Only)
                </span>
              </div>

              <p className="text-sm leading-relaxed">{result.summary}</p>

              {/* Domain Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-kavach-bg/70 border border-kavach-border">
                  <div className="text-[11px] text-kavach-muted uppercase">Root Domain</div>
                  <div className="font-mono text-xs font-bold mt-1 break-all text-[#E9B949]">
                    {result.domainInfo.rootDomain}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-kavach-bg/70 border border-kavach-border">
                  <div className="text-[11px] text-kavach-muted uppercase">TLD</div>
                  <div className="font-mono text-xs font-bold mt-1">.{result.domainInfo.tld}</div>
                </div>
                <div className="p-3 rounded-xl bg-kavach-bg/70 border border-kavach-border">
                  <div className="text-[11px] text-kavach-muted uppercase">Subdomains</div>
                  <div className="font-mono text-xs font-bold mt-1 break-all">
                    {result.domainInfo.subdomains.length
                      ? result.domainInfo.subdomains.join('.')
                      : 'None'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-kavach-bg/70 border border-kavach-border">
                  <div className="text-[11px] text-kavach-muted uppercase">Resolved IPs</div>
                  <div className="font-mono text-xs font-bold mt-1 break-all">
                    {result.domainInfo.resolvedIps.length
                      ? result.domainInfo.resolvedIps[0]
                      : 'Unresolved'}
                  </div>
                </div>
              </div>

              {/* SSRF & Safe Browsing Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white/[0.025] border border-kavach-border flex items-start gap-2.5">
                  <Server className="w-4 h-4 text-[#55D6BE] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">SSRF-Safe Server Probe</div>
                    <div className="text-kavach-muted mt-0.5">
                      {result.domainInfo.ssrfBlocked
                        ? result.domainInfo.ssrfReason
                        : result.probeResult.probed
                        ? `HTTP ${result.probeResult.statusCode} · Redirects disabled (${
                            result.probeResult.hasRedirect ? 'Redirect header seen, not followed' : 'Direct response'
                          })`
                        : result.probeResult.error || result.probeResult.note}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.025] border border-kavach-border flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#E9B949] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">External Threat Feed</div>
                    <div className="text-kavach-muted mt-0.5">
                      Google Safe Browsing: {result.safeBrowsing.status}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Anomalies & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="kavach-card p-6 space-y-3">
              <h3 className="font-bold text-base">Detected Domain & URL Anomalies</h3>
              {result.anomalies.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#55D6BE]/10 border border-[#55D6BE]/30 text-xs text-[#55D6BE]">
                  No structural spoofing anomalies detected. Always verify the exact domain name before entering credentials.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {result.anomalies.map((anom, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-white/[0.025] border border-kavach-border"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-sm">{anom.type}</span>
                        <RiskBadge classification={anom.severity} />
                      </div>
                      <p className="text-xs text-kavach-muted">{anom.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="kavach-card p-6 space-y-3">
              <h3 className="font-bold text-base">Security Recommendations</h3>
              <ul className="space-y-2.5">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#55D6BE] shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-kavach-muted pt-3 border-t border-kavach-border">
                {result.httpsDisclaimer}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
