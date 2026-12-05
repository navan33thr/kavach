import React from 'react';
import { KavachProvider, useKavach } from './context/KavachContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Shell } from './components/Shell';
import { DemoLauncherModal } from './components/DemoLauncherModal';

import { OverviewPage } from './pages/OverviewPage';
import { ScamScannerPage } from './pages/ScamScannerPage';
import { LinkInspectorPage } from './pages/LinkInspectorPage';
import { VoiceGuardPage } from './pages/VoiceGuardPage';
import { AiChatPage } from './pages/AiChatPage';
import { PanicModePage } from './pages/PanicModePage';
import { FamilyShieldPage } from './pages/FamilyShieldPage';
import { ScamIntelligencePage } from './pages/ScamIntelligencePage';
import { ScamSimulatorPage } from './pages/ScamSimulatorPage';
import { SecurityReportsPage } from './pages/SecurityReportsPage';
import { SettingsPage } from './pages/SettingsPage';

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
          <ActivePageRouter />
        </Shell>
        <DemoLauncherModal />
      </KavachProvider>
    </ErrorBoundary>
  );
}
