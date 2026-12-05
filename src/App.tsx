import React, { Suspense, lazy } from 'react';
import { KavachProvider, useKavach } from './context/KavachContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Shell } from './components/Shell';
import { DemoLauncherModal } from './components/DemoLauncherModal';
import { OverviewPage } from './pages/OverviewPage';

const ScamScannerPage = lazy(() =>
  import('./pages/ScamScannerPage').then((m) => ({ default: m.ScamScannerPage }))
);
const LinkInspectorPage = lazy(() =>
  import('./pages/LinkInspectorPage').then((m) => ({ default: m.LinkInspectorPage }))
);
const VoiceGuardPage = lazy(() =>
  import('./pages/VoiceGuardPage').then((m) => ({ default: m.VoiceGuardPage }))
);
const AiChatPage = lazy(() =>
  import('./pages/AiChatPage').then((m) => ({ default: m.AiChatPage }))
);
const PanicModePage = lazy(() =>
  import('./pages/PanicModePage').then((m) => ({ default: m.PanicModePage }))
);
const FamilyShieldPage = lazy(() =>
  import('./pages/FamilyShieldPage').then((m) => ({ default: m.FamilyShieldPage }))
);
const ScamIntelligencePage = lazy(() =>
  import('./pages/ScamIntelligencePage').then((m) => ({ default: m.ScamIntelligencePage }))
);
const ScamSimulatorPage = lazy(() =>
  import('./pages/ScamSimulatorPage').then((m) => ({ default: m.ScamSimulatorPage }))
);
const SecurityReportsPage = lazy(() =>
  import('./pages/SecurityReportsPage').then((m) => ({ default: m.SecurityReportsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const PageSkeleton: React.FC = () => (
  <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading module">
    <div className="h-24 rounded-2xl bg-white/5 border border-kavach-border" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="h-44 rounded-2xl bg-white/5 border border-kavach-border" />
      <div className="h-44 rounded-2xl bg-white/5 border border-kavach-border md:col-span-2" />
    </div>
  </div>
);

const ActivePageRouter: React.FC = () => {
  const { activeTab } = useKavach();

  switch (activeTab) {
    case 'overview':
      return <OverviewPage />;
    case 'scanner':
      return <ScamScannerPage />;
    case 'links':
      return <LinkInspectorPage />;
    case 'voiceguard':
      return <VoiceGuardPage />;
    case 'chat':
      return <AiChatPage />;
    case 'panic':
      return <PanicModePage />;
    case 'family':
      return <FamilyShieldPage />;
    case 'intelligence':
      return <ScamIntelligencePage />;
    case 'simulator':
      return <ScamSimulatorPage />;
    case 'reports':
      return <SecurityReportsPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <OverviewPage />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <KavachProvider>
        <Shell>
          <Suspense fallback={<PageSkeleton />}>
            <ActivePageRouter />
          </Suspense>
        </Shell>
        <DemoLauncherModal />
      </KavachProvider>
    </ErrorBoundary>
  );
}
