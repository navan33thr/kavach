import React, { useMemo, useState } from 'react';
import {
  FileBarChart2,
  Search,
  Download,
  Printer,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useKavach } from '../context/KavachContext';
import { RiskBadge } from '../components/RiskBadge';

export const SecurityReportsPage: React.FC = () => {
  const { scanHistory, toggleReported } = useKavach();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scanHistory.filter((item) => {
      const matchType = typeFilter === 'All' || item.type === typeFilter;
      const matchRisk = riskFilter === 'All' || item.classification === riskFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchType && matchRisk && matchQuery;
    });
  }, [scanHistory, search, typeFilter, riskFilter]);

  const riskDistribution = useMemo(() => {
    const counts = {
      Critical: 0,
      'High Risk': 0,
      Suspicious: 0,
      'Low / Safe': 0,
    };
    scanHistory.forEach((s) => {
      if (s.classification === 'Critical') counts.Critical += 1;
      else if (s.classification === 'High Risk') counts['High Risk'] += 1;
      else if (s.classification === 'Suspicious') counts.Suspicious += 1;
      else counts['Low / Safe'] += 1;
    });
    return [
      { name: 'Critical', value: counts.Critical, color: '#FF5C67' },
      { name: 'High Risk', value: counts['High Risk'], color: '#FB923C' },
      { name: 'Suspicious', value: counts.Suspicious, color: '#E9B949' },
      { name: 'Low / Safe', value: counts['Low / Safe'], color: '#55D6BE' },
    ].filter((d) => d.value > 0);
  }, [scanHistory]);

  const typeDistribution = useMemo(() => {
    const counts = { Message: 0, URL: 0, Voice: 0 };
    scanHistory.forEach((s) => {
      counts[s.type] = (counts[s.type] || 0) + 1;
    });
    return [
      { type: 'Message', count: counts.Message },
      { type: 'URL', count: counts.URL },
      { type: 'Voice', count: counts.Voice },
    ];
  }, [scanHistory]);

  const exportCsv = () => {
    const headers = ['Timestamp', 'Type', 'Title', 'Category', 'RiskScore', 'Classification', 'Reported', 'SampleData', 'Summary'];
    const rows = filtered.map((r) => [
      r.timestamp,
      r.type,
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.category.replace(/"/g, '""')}"`,
      r.riskScore,
      r.classification,
      r.reported ? 'Yes' : 'No',
      r.isSampleData ? 'Yes' : 'No',
      `"${r.summary.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kavach-security-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <FileBarChart2 className="w-6 h-6 text-[#E9B949]" />
            Security Reports & Audit Log
          </h1>
          <p className="text-sm text-kavach-muted">
            Inspect your scan history, threat distribution, and export evidence reports to CSV or PDF.
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-kavach-border text-xs font-semibold hover:border-[#55D6BE]/50 transition"
          >
            <Download className="w-4 h-4 text-[#55D6BE]" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E9B949] text-[#080D18] text-xs font-bold hover:brightness-110 transition"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="kavach-card p-5">
          <h3 className="font-bold text-base mb-1">Risk Distribution</h3>
          <p className="text-xs text-kavach-muted mb-3">Breakdown across recorded scans</p>
          <div className="h-56">
            {riskDistribution.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-kavach-muted">
                No scan data available to chart yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {riskDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101827',
                      borderColor: 'rgba(146,159,178,0.2)',
                      borderRadius: '12px',
                      color: '#F5F7FA',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs mt-1">
            {riskDistribution.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </div>

        <div className="kavach-card p-5">
          <h3 className="font-bold text-base mb-1">Scans by Vector</h3>
          <p className="text-xs text-kavach-muted mb-3">Messages, URLs, and Voice recordings</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,159,178,0.1)" />
                <XAxis dataKey="type" stroke="#929FB2" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#929FB2" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101827',
                    borderColor: 'rgba(146,159,178,0.2)',
                    borderRadius: '12px',
                    color: '#F5F7FA',
                  }}
                />
                <Bar dataKey="count" fill="#55D6BE" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="kavach-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-kavach-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by keyword, category, or URL..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-kavach-bg border border-kavach-border text-xs font-semibold"
          >
            <option value="All">All Types</option>
            <option value="Message">Message</option>
            <option value="URL">URL</option>
            <option value="Voice">Voice</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-kavach-bg border border-kavach-border text-xs font-semibold"
          >
            <option value="All">All Risk Levels</option>
            <option value="Critical">Critical</option>
            <option value="High Risk">High Risk</option>
            <option value="Suspicious">Suspicious</option>
            <option value="Low Structural Risk">Low Structural Risk</option>
          </select>
        </div>
      </div>

      {/* Timeline / Table */}
      <div className="kavach-card p-5 space-y-3">
        <h3 className="font-bold text-base">Incident & Scan Timeline ({filtered.length})</h3>
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-kavach-muted">
            No matching scan records found.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-white/[0.025] border border-kavach-border flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-white/5 text-kavach-muted">
                      {item.type}
                    </span>
                    <span className="font-bold text-sm truncate max-w-lg">{item.title}</span>
                    {item.isSampleData && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E9B949]/15 text-[#E9B949] font-semibold">
                        Sample Demo Data
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-kavach-muted">{item.summary}</p>
                  <div className="flex items-center gap-3 text-[11px] text-kavach-muted pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                    <span>Category: {item.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <RiskBadge classification={item.classification} score={item.riskScore} />
                  <button
                    onClick={() => toggleReported(item.id)}
                    className={`no-print inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      item.reported
                        ? 'bg-[#55D6BE]/15 border-[#55D6BE]/40 text-[#55D6BE]'
                        : 'border-kavach-border text-kavach-muted hover:text-kavach-text'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {item.reported ? 'Reported' : 'Mark Reported'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
