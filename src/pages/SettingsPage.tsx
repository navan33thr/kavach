import React from 'react';
import {
  Settings,
  Sun,
  Moon,
  Eye,
  Bell,
  Trash2,
  RefreshCw,
  Server,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    apiHealth,
    refreshApiHealth,
    clearScanHistory,
    setActiveTab,
    trustedContacts,
  } = useKavach();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#E9B949]" />
          Settings & Personalisation
        </h1>
        <p className="text-sm text-kavach-muted">
          Customise accessibility, theme, privacy controls, and inspect live server AI status.
        </p>
      </div>

      {/* User Profile & Appearance */}
      <div className="kavach-card p-6 space-y-5">
        <h2 className="font-bold text-lg">Profile & Interface</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-kavach-muted mb-1.5">
              Display Name (for dashboard greeting)
            </label>
            <input
              type="text"
              value={settings.userName}
              onChange={(e) => updateSettings({ userName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-kavach-muted mb-1.5">
              Preferred Explanation Language
            </label>
            <select
              value={settings.language}
              onChange={(e) =>
                updateSettings({
                  language: e.target.value as 'en' | 'hi' | 'ta' | 'te',
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
            >
              <option value="en">English (Primary)</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="te">Telugu (తెలుగు)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <button
            onClick={() =>
              updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
            className="p-4 rounded-xl bg-white/[0.025] border border-kavach-border flex items-center justify-between hover:border-[#E9B949]/40 transition"
          >
            <div className="flex items-center gap-3 text-left">
              {settings.theme === 'dark' ? (
                <Moon className="w-5 h-5 text-[#E9B949]" />
              ) : (
                <Sun className="w-5 h-5 text-[#E9B949]" />
              )}
              <div>
                <div className="font-bold text-sm">Theme Mode</div>
                <div className="text-xs text-kavach-muted">
                  Currently: {settings.theme === 'dark' ? 'Midnight Navy (Dark)' : 'Daylight (Light)'}
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-[#E9B949]">Switch</span>
          </button>

          <button
            onClick={() =>
              updateSettings({ accessibilityMode: !settings.accessibilityMode })
            }
            className={`p-4 rounded-xl border flex items-center justify-between transition ${
              settings.accessibilityMode
                ? 'bg-[#55D6BE]/12 border-[#55D6BE]/40'
                : 'bg-white/[0.025] border-kavach-border hover:border-[#55D6BE]/40'
            }`}
          >
            <div className="flex items-center gap-3 text-left">
              <Eye className="w-5 h-5 text-[#55D6BE]" />
              <div>
                <div className="font-bold text-sm">Accessibility Mode</div>
                <div className="text-xs text-kavach-muted">
                  Larger text & high-visibility focus rings
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-[#55D6BE]">
              {settings.accessibilityMode ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {/* Notifications & Trusted Contacts */}
      <div className="kavach-card p-6 space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#55D6BE]" />
          Alerts & Family Circle
        </h2>

        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-kavach-border cursor-pointer">
            <span>High-Risk Threat Warnings</span>
            <input
              type="checkbox"
              checked={settings.highRiskAlerts}
              onChange={(e) => updateSettings({ highRiskAlerts: e.target.checked })}
              className="accent-[#E9B949]"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-kavach-border cursor-pointer">
            <span>Show Daily Cyber Awareness Tip on Dashboard</span>
            <input
              type="checkbox"
              checked={settings.dailyAwarenessTip}
              onChange={(e) => updateSettings({ dailyAwarenessTip: e.target.checked })}
              className="accent-[#E9B949]"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-kavach-muted flex items-center gap-2">
            <Users className="w-4 h-4 text-[#55D6BE]" />
            <span>{trustedContacts.length} Trusted Contacts configured</span>
          </div>
          <button
            onClick={() => setActiveTab('family')}
            className="text-xs font-bold text-[#E9B949] hover:underline"
          >
            Manage Family Shield →
          </button>
        </div>
      </div>

      {/* Data Privacy & History */}
      <div className="kavach-card p-6 space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#55D6BE]" />
          Data Privacy & Scan History
        </h2>
        <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-kavach-border text-sm cursor-pointer">
          <span>Store scan history locally in this browser</span>
          <input
            type="checkbox"
            checked={settings.storeHistoryLocally}
            onChange={(e) => updateSettings({ storeHistoryLocally: e.target.checked })}
            className="accent-[#55D6BE]"
          />
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => clearScanHistory(false)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF5C67]/15 border border-[#FF5C67]/40 text-[#FF5C67] text-xs font-bold hover:bg-[#FF5C67] hover:text-white transition"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Scan History
          </button>
          <button
            onClick={() => clearScanHistory(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-kavach-border text-xs font-semibold hover:bg-white/5 transition"
          >
            <RefreshCw className="w-4 h-4" />
            Restore Sample Demo Data
          </button>
        </div>
      </div>

      {/* Server API Configuration Status */}
      <div className="kavach-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Server className="w-5 h-5 text-[#E9B949]" />
            Backend & API Configuration Status
          </h2>
          <button
            onClick={refreshApiHealth}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55D6BE] hover:underline"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-kavach-bg/70 border border-kavach-border">
            <div className="text-kavach-muted">Backend API</div>
            <div className="font-bold mt-1">
              {apiHealth.reachable ? 'Connected (Port 3001)' : 'Offline / Unreachable'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-kavach-bg/70 border border-kavach-border">
            <div className="text-kavach-muted">Gemini AI Key (Server-Side)</div>
            <div
              className={`font-bold mt-1 ${
                apiHealth.geminiConfigured ? 'text-[#55D6BE]' : 'text-[#E9B949]'
              }`}
            >
              {apiHealth.geminiConfigured ? `Live (${apiHealth.model})` : 'Not Set — Demo Mode'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-kavach-bg/70 border border-kavach-border">
            <div className="text-kavach-muted">Google Safe Browsing</div>
            <div className="font-bold mt-1">
              {apiHealth.safeBrowsingConfigured ? 'Configured' : 'Optional (Not Set)'}
            </div>
          </div>
        </div>
        <p className="text-xs text-kavach-muted">
          Security Guarantee: All API keys are read strictly on the Node.js server via <code className="px-1 py-0.5 rounded bg-white/5">.env</code> and are never exposed in frontend code.
        </p>
      </div>
    </div>
  );
};
