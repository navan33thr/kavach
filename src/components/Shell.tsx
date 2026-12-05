import React, { useState } from 'react';
import {
  LayoutDashboard,
  ScanSearch,
  Link2,
  AudioLines,
  MessageSquareHeart,
  ShieldAlert,
  Users,
  Radar,
  GraduationCap,
  FileBarChart2,
  Settings,
  Shield,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Play,
  Eye,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';
import type { NavSection } from '../types/kavach';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  danger?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'scanner', label: 'Scam Scanner', icon: ScanSearch, badge: 'AI' },
  { id: 'links', label: 'Link Inspector', icon: Link2 },
  { id: 'voiceguard', label: 'VoiceGuard', icon: AudioLines },
  { id: 'chat', label: 'AI Chat Protection', icon: MessageSquareHeart },
  { id: 'panic', label: 'Panic Mode', icon: ShieldAlert, danger: true },
  { id: 'family', label: 'Family Shield', icon: Users },
  { id: 'intelligence', label: 'Scam Intelligence', icon: Radar },
  { id: 'simulator', label: 'Learn & Practice', icon: GraduationCap },
  { id: 'reports', label: 'Security Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    apiHealth,
    settings,
    updateSettings,
    setDemoModalOpen,
  } = useKavach();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPanicScreen = activeTab === 'panic';

  const handleNav = (id: NavSection) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-kavach-bg text-kavach-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#E9B949] focus:text-[#080D18] focus:font-bold"
      >
        Skip to main content
      </a>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-kavach-border bg-kavach-secondary/95 transition-all duration-200 no-print ${
          collapsed ? 'w-[78px]' : 'w-[264px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-kavach-border">
          <button
            onClick={() => handleNav('overview')}
            className="flex items-center gap-3 text-left min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E9B949] to-[#D49B27] text-[#080D18] flex items-center justify-center shadow-glow shrink-0">
              <Shield className="w-5 h-5 stroke-[2.4]" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="font-extrabold tracking-tight text-base leading-none">
                  KAVACH
                </div>
                <div className="text-[11px] text-[#55D6BE] font-medium mt-1 truncate">
                  Think Before You Trust
                </div>
              </div>
            )}
          </button>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-kavach-muted hover:text-kavach-text hover:bg-white/5 transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Emergency Panic CTA inside Sidebar */}
        <div className="p-3">
          <button
            onClick={() => handleNav('panic')}
            className={`w-full flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl font-bold text-sm transition shadow-glow-danger ${
              isPanicScreen
                ? 'bg-[#FF5C67] text-white ring-2 ring-[#FF5C67]/60'
                : 'bg-[#FF5C67]/15 text-[#FF5C67] border border-[#FF5C67]/40 hover:bg-[#FF5C67] hover:text-white'
            }`}
            title="Activate Panic Mode"
          >
            <ShieldAlert className="w-4 h-4 shrink-0 animate-pulse" />
            {!collapsed && <span>PANIC MODE</span>}
          </button>
        </div>

        <nav className="flex-1 px-3 py-1 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {NAV_ITEMS.filter((i) => i.id !== 'panic').map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-[#E9B949]/14 text-[#E9B949] border border-[#E9B949]/30 shadow-sm'
                    : 'text-kavach-muted hover:text-kavach-text hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E9B949]' : ''}`} />
                {!collapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {!collapsed && item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#55D6BE]/15 text-[#55D6BE]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Status */}
        <div className="p-3 border-t border-kavach-border">
          <div
            className={`rounded-xl p-2.5 bg-white/[0.03] border border-kavach-border flex items-center ${
              collapsed ? 'justify-center' : 'gap-2.5'
            }`}
            title={
              apiHealth.geminiConfigured
                ? 'Live Gemini AI Connected'
                : 'Demo Mode Active (No server GEMINI_API_KEY)'
            }
          >
            {apiHealth.reachable ? (
              <Wifi
                className={`w-4 h-4 shrink-0 ${
                  apiHealth.geminiConfigured ? 'text-[#55D6BE]' : 'text-[#E9B949]'
                }`}
              />
            ) : (
              <WifiOff className="w-4 h-4 shrink-0 text-[#FF5C67]" />
            )}
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">
                  {apiHealth.geminiConfigured
                    ? 'Live Gemini AI'
                    : apiHealth.reachable
                    ? 'Demo Engine Active'
                    : 'API Unreachable'}
                </div>
                <div className="text-[11px] text-kavach-muted truncate">
                  {apiHealth.geminiConfigured ? apiHealth.model : 'Server-side Demo Mode'}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-kavach-secondary border-r border-kavach-border flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-kavach-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E9B949] to-[#D49B27] text-[#080D18] flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-sm">KAVACH</div>
                  <div className="text-[11px] text-[#55D6BE]">Personal Fraud Bodyguard</div>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-kavach-muted hover:text-kavach-text"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      item.danger
                        ? 'bg-[#FF5C67]/15 text-[#FF5C67] border border-[#FF5C67]/35'
                        : active
                        ? 'bg-[#E9B949]/15 text-[#E9B949] border border-[#E9B949]/30'
                        : 'text-kavach-muted hover:text-kavach-text hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="h-16 px-4 md:px-6 border-b border-kavach-border bg-kavach-secondary/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-kavach-border text-kavach-text hover:bg-white/5"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm md:text-base truncate">
                  {NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'KAVACH'}
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    !apiHealth.reachable
                      ? 'bg-[#FF5C67]/10 text-[#FF5C67] border-[#FF5C67]/30'
                      : apiHealth.geminiConfigured
                      ? 'bg-[#55D6BE]/10 text-[#55D6BE] border-[#55D6BE]/30'
                      : 'bg-[#E9B949]/10 text-[#E9B949] border-[#E9B949]/30'
                  }`}
                >
                  {!apiHealth.reachable
                    ? 'OFFLINE DEMO'
                    : apiHealth.geminiConfigured
                    ? 'LIVE AI'
                    : 'DEMO MODE'}
                </span>
              </div>
              <p className="text-[11px] text-kavach-muted hidden sm:block truncate">
                Your AI-powered personal fraud bodyguard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <button
              onClick={() => setDemoModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E9B949]/15 border border-[#E9B949]/35 text-[#E9B949] hover:bg-[#E9B949]/25 text-xs md:text-sm font-semibold transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Try Demo</span>
            </button>

            <button
              onClick={() =>
                updateSettings({ accessibilityMode: !settings.accessibilityMode })
              }
              title="Toggle Accessibility Mode (Larger text & high-focus)"
              aria-pressed={settings.accessibilityMode}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                settings.accessibilityMode
                  ? 'bg-[#55D6BE]/20 border-[#55D6BE]/50 text-[#55D6BE]'
                  : 'border-kavach-border text-kavach-muted hover:text-kavach-text hover:bg-white/5'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{settings.accessibilityMode ? 'A11y On' : 'Easy Read'}</span>
            </button>

            <button
              onClick={() => handleNav('panic')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF5C67] text-white font-bold text-xs md:text-sm shadow-glow-danger hover:brightness-110 transition"
            >
              <ShieldAlert className="w-4 h-4" />
              <span className="hidden sm:inline">PANIC MODE</span>
              <span className="sm:hidden">SOS</span>
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main id="main-content" tabIndex={-1} className="flex-1 p-4 md:p-6 lg:p-8 kavach-grid-bg overflow-y-auto focus:outline-none">
          <div className="max-w-[1380px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};
