import React, { useMemo, useState } from 'react';
import {
  Radar,
  Search,
  ShieldAlert,
  CheckCircle2,
  Eye,
  GitCompare,
  AlertTriangle,
} from 'lucide-react';
import { SCAM_INTELLIGENCE_LIBRARY, type ScamIntelCategory } from '../data/demoData';
import { RiskBadge } from '../components/RiskBadge';

export const ScamIntelligencePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [selected, setSelected] = useState<ScamIntelCategory>(SCAM_INTELLIGENCE_LIBRARY[0]);
  const [compareMode, setCompareMode] = useState(false);
  const [compareTarget, setCompareTarget] = useState<ScamIntelCategory>(SCAM_INTELLIGENCE_LIBRARY[2]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SCAM_INTELLIGENCE_LIBRARY.filter((item) => {
      const matchesSeverity =
        severityFilter === 'All' ||
        item.severity === severityFilter ||
        item.reportType === severityFilter;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.howItWorks.toLowerCase().includes(q) ||
        item.warningSigns.some((w) => w.toLowerCase().includes(q));
      return matchesSeverity && matchesSearch;
    });
  }, [search, severityFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <Radar className="w-6 h-6 text-[#E9B949]" />
            Scam Intelligence Centre
          </h1>
          <p className="text-sm text-kavach-muted">
            Learn how 10 major AI-age scams operate. Educational examples are clearly distinguished from verified pattern advisories.
          </p>
        </div>

        <button
          onClick={() => setCompareMode((m) => !m)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition ${
            compareMode
              ? 'bg-[#55D6BE] text-[#080D18] border-[#55D6BE]'
              : 'border-kavach-border text-kavach-text hover:border-[#55D6BE]/50'
          }`}
        >
          <GitCompare className="w-4 h-4" />
          {compareMode ? 'Exit Pattern Explorer' : 'Scam Pattern Explorer (Compare)'}
        </button>
      </div>

      {/* Filters & Search */}
      <div className="kavach-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-kavach-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scams, tactics, or warning signs..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm focus:outline-none focus:border-[#E9B949]/60"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            'All',
            'Critical',
            'High',
            'Medium',
            'Verified Pattern Advisory',
            'Educational Threat Profile',
          ].map((f) => (
            <button
              key={f}
              onClick={() => setSeverityFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                severityFilter === f
                  ? 'bg-[#E9B949]/15 border-[#E9B949]/50 text-[#E9B949]'
                  : 'border-kavach-border text-kavach-muted hover:text-kavach-text'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Pattern Explorer Side-by-Side Comparison */}
      {compareMode ? (
        <div className="kavach-card p-6 space-y-4 border-[#55D6BE]/35">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-lg text-[#55D6BE]">
                Scam Pattern Explorer — Side-by-Side Tactic Comparison
              </h2>
              <p className="text-xs text-kavach-muted">
                Compare two scam categories to see how scammers reuse urgency, secrecy, and authority across different disguises.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              { item: selected, setter: setSelected, label: 'Pattern A' },
              { item: compareTarget, setter: setCompareTarget, label: 'Pattern B' },
            ].map(({ item, setter, label }) => (
              <div
                key={label}
                className="p-4 rounded-2xl bg-kavach-bg/70 border border-kavach-border space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-[#E9B949]">{label}</span>
                  <select
                    value={item.id}
                    onChange={(e) => {
                      const found = SCAM_INTELLIGENCE_LIBRARY.find(
                        (x) => x.id === e.target.value
                      );
                      if (found) setter(found);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-kavach-card border border-kavach-border text-xs font-semibold"
                  >
                    {SCAM_INTELLIGENCE_LIBRARY.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base">{item.title}</h3>
                  <RiskBadge
                    classification={
                      item.severity === 'Critical'
                        ? 'Critical'
                        : item.severity === 'High'
                        ? 'High Risk'
                        : 'Suspicious'
                    }
                  />
                </div>
                <p className="text-xs text-kavach-muted">{item.howItWorks}</p>
                <div>
                  <div className="text-[11px] font-bold uppercase text-kavach-muted mb-1">
                    What Scammers Want
                  </div>
                  <div className="text-xs font-semibold text-[#FF8A92]">{item.whatScammersWant}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-kavach-muted mb-1">
                    Key Warning Signs
                  </div>
                  <ul className="space-y-1 text-xs">
                    {item.warningSigns.map((w) => (
                      <li key={w} className="flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#E9B949] shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Category Grid */}
          <div className="lg:col-span-1 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {filtered.map((item) => {
              const active = selected.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className={`w-full text-left p-4 rounded-2xl border transition ${
                    active
                      ? 'bg-[#E9B949]/12 border-[#E9B949]/50 shadow-glow'
                      : 'bg-kavach-card border-kavach-border hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 text-kavach-muted">
                      {item.reportType}
                    </span>
                    <RiskBadge
                      classification={
                        item.severity === 'Critical'
                          ? 'Critical'
                          : item.severity === 'High'
                          ? 'High Risk'
                          : 'Suspicious'
                      }
                    />
                  </div>
                  <div className="font-bold text-sm">{item.title}</div>
                  <div className="text-xs text-kavach-muted line-clamp-2 mt-1">
                    {item.howItWorks}
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="kavach-card p-6 text-center text-xs text-kavach-muted">
                No scam categories match your search filter.
              </div>
            )}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-2 kavach-card p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-kavach-border pb-4">
              <div>
                <div className="text-xs font-semibold text-[#55D6BE] mb-1">
                  {selected.reportType}
                </div>
                <h2 className="text-2xl font-extrabold">{selected.title}</h2>
              </div>
              <RiskBadge
                classification={
                  selected.severity === 'Critical'
                    ? 'Critical'
                    : selected.severity === 'High'
                    ? 'High Risk'
                    : 'Suspicious'
                }
              />
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-kavach-muted mb-1.5">
                How This Scam Works
              </h3>
              <p className="text-sm leading-relaxed">{selected.howItWorks}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#FF5C67]/10 border border-[#FF5C67]/25">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FF5C67] mb-1 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                What Scammers Want
              </div>
              <p className="text-sm font-medium">{selected.whatScammersWant}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#E9B949]">
                  Common Warning Signs
                </h3>
                <ul className="space-y-2">
                  {selected.warningSigns.map((sign) => (
                    <li key={sign} className="flex items-start gap-2 text-xs leading-relaxed">
                      <Eye className="w-4 h-4 text-[#E9B949] shrink-0 mt-0.5" />
                      <span>{sign}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#55D6BE]">
                  How To Protect Yourself
                </h3>
                <ul className="space-y-2">
                  {selected.protectionSteps.map((step) => (
                    <li key={step} className="flex items-start gap-2 text-xs leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#55D6BE] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-kavach-bg/70 border border-kavach-border text-xs">
              <span className="font-bold text-kavach-text block mb-1">
                Fictional / Educational Scenario Example:
              </span>
              <span className="text-kavach-muted">{selected.exampleScenario}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
