import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  ApiHealthStatus,
  AppSettings,
  DemoScenarioLaunch,
  FamilyAlert,
  NavSection,
  PanicIncidentNote,
  ScanRecord,
  TrustedContact,
} from '../types/kavach';
import { SAMPLE_SCAN_HISTORY, SAMPLE_TRUSTED_CONTACTS } from '../data/demoData';
import { fetchApiHealth } from '../services/api';

const STORAGE_KEY = 'kavach_ecosystem_state_v1';

interface KavachContextValue {
  activeTab: NavSection;
  setActiveTab: (tab: NavSection) => void;
  scanHistory: ScanRecord[];
  addScanRecord: (record: Omit<ScanRecord, 'id' | 'timestamp'>) => void;
  toggleReported: (id: string) => void;
  clearScanHistory: (keepSamples?: boolean) => void;
  trustedContacts: TrustedContact[];
  addTrustedContact: (contact: Omit<TrustedContact, 'id' | 'safetyScore' | 'completedChecks' | 'totalChecks'>) => void;
  removeTrustedContact: (id: string) => void;
  toggleContactPanicNotify: (id: string) => void;
  familyAlerts: FamilyAlert[];
  sendFamilyAlert: (alert: Omit<FamilyAlert, 'id' | 'timestamp'>) => void;
  panicIncidents: PanicIncidentNote[];
  savePanicIncident: (incident: Omit<PanicIncidentNote, 'id' | 'timestamp'>) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  apiHealth: ApiHealthStatus;
  refreshApiHealth: () => Promise<void>;
  demoLaunch: DemoScenarioLaunch | null;
  launchDemoScenario: (id: DemoScenarioLaunch['id']) => void;
  clearDemoLaunch: () => void;
  isDemoModalOpen: boolean;
  setDemoModalOpen: (open: boolean) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  userName: 'Aarav',
  theme: 'dark',
  accessibilityMode: false,
  language: 'en',
  highRiskAlerts: true,
  familyNotifications: true,
  dailyAwarenessTip: true,
  storeHistoryLocally: true,
};

const KavachContext = createContext<KavachContextValue | null>(null);

export const KavachProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavSection>('overview');
  const [isDemoModalOpen, setDemoModalOpen] = useState(false);
  const [demoLaunch, setDemoLaunch] = useState<DemoScenarioLaunch | null>(null);

  const [scanHistory, setScanHistory] = useState<ScanRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.scanHistory)) return parsed.scanHistory;
      }
    } catch {
      // ignore parse errors
    }
    return SAMPLE_SCAN_HISTORY;
  });

  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.trustedContacts)) return parsed.trustedContacts;
      }
    } catch {
      // ignore
    }
    return SAMPLE_TRUSTED_CONTACTS;
  });

  const [familyAlerts, setFamilyAlerts] = useState<FamilyAlert[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.familyAlerts)) return parsed.familyAlerts;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'fa-sample-1',
        timestamp: '2026-12-04T19:30:00+05:30',
        recipientNames: ['Meera Sharma', 'Rohan Sharma'],
        incidentType: 'Demo Family Check-in',
        summary: 'Sample alert: Verified suspicious hospital call was a spoofed number.',
        simulated: true,
      },
    ];
  });

  const [panicIncidents, setPanicIncidents] = useState<PanicIncidentNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.panicIncidents)) return parsed.panicIncidents;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.settings) return { ...DEFAULT_SETTINGS, ...parsed.settings };
      }
    } catch {
      // ignore
    }
    return DEFAULT_SETTINGS;
  });

  const [apiHealth, setApiHealth] = useState<ApiHealthStatus>({
    status: 'checking',
    mode: 'demo',
    geminiConfigured: false,
    safeBrowsingConfigured: false,
    model: 'gemini-2.5-flash',
    reachable: false,
  });

  const refreshApiHealth = useCallback(async () => {
    const health = await fetchApiHealth();
    setApiHealth(health);
  }, []);

  useEffect(() => {
    refreshApiHealth();
  }, [refreshApiHealth]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }

    if (settings.accessibilityMode) {
      root.classList.add('a11y-mode');
    } else {
      root.classList.remove('a11y-mode');
    }
  }, [settings.theme, settings.accessibilityMode]);

  useEffect(() => {
    if (!settings.storeHistoryLocally) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          scanHistory,
          trustedContacts,
          familyAlerts,
          panicIncidents,
          settings,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [scanHistory, trustedContacts, familyAlerts, panicIncidents, settings]);

  const addScanRecord = useCallback((record: Omit<ScanRecord, 'id' | 'timestamp'>) => {
    const newItem: ScanRecord = {
      ...record,
      id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      isSampleData: false,
    };
    setScanHistory((prev) => [newItem, ...prev].slice(0, 100));
  }, []);

  const toggleReported = useCallback((id: string) => {
    setScanHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, reported: !item.reported } : item))
    );
  }, []);

  const clearScanHistory = useCallback((keepSamples = false) => {
    setScanHistory(keepSamples ? SAMPLE_SCAN_HISTORY : []);
  }, []);

  const addTrustedContact = useCallback(
    (contact: Omit<TrustedContact, 'id' | 'safetyScore' | 'completedChecks' | 'totalChecks'>) => {
      const newContact: TrustedContact = {
        ...contact,
        id: `fc-${Date.now()}`,
        safetyScore: 70,
        completedChecks: 2,
        totalChecks: 5,
      };
      setTrustedContacts((prev) => [...prev, newContact]);
    },
    []
  );

  const removeTrustedContact = useCallback((id: string) => {
    setTrustedContacts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const toggleContactPanicNotify = useCallback((id: string) => {
    setTrustedContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, notifyOnPanic: !c.notifyOnPanic } : c))
    );
  }, []);

  const sendFamilyAlert = useCallback((alert: Omit<FamilyAlert, 'id' | 'timestamp'>) => {
    const entry: FamilyAlert = {
      ...alert,
      id: `fa-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setFamilyAlerts((prev) => [entry, ...prev]);
  }, []);

  const savePanicIncident = useCallback((incident: Omit<PanicIncidentNote, 'id' | 'timestamp'>) => {
    const entry: PanicIncidentNote = {
      ...incident,
      id: `panic-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setPanicIncidents((prev) => [entry, ...prev]);
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const launchDemoScenario = useCallback((id: DemoScenarioLaunch['id']) => {
    const targetMap: Record<DemoScenarioLaunch['id'], NavSection> = {
      'digital-arrest': 'scanner',
      'family-voice': 'voiceguard',
      'fake-kyc': 'links',
    };
    const targetTab = targetMap[id];
    setDemoLaunch({ id, targetTab, autoRun: true, nonce: Date.now() });
    setActiveTab(targetTab);
    setDemoModalOpen(false);
  }, []);

  const clearDemoLaunch = useCallback(() => setDemoLaunch(null), []);

  return (
    <KavachContext.Provider
      value={{
        activeTab,
        setActiveTab,
        scanHistory,
        addScanRecord,
        toggleReported,
        clearScanHistory,
        trustedContacts,
        addTrustedContact,
        removeTrustedContact,
        toggleContactPanicNotify,
        familyAlerts,
        sendFamilyAlert,
        panicIncidents,
        savePanicIncident,
        settings,
        updateSettings,
        apiHealth,
        refreshApiHealth,
        demoLaunch,
        launchDemoScenario,
        clearDemoLaunch,
        isDemoModalOpen,
        setDemoModalOpen,
      }}
    >
      {children}
    </KavachContext.Provider>
  );
};

export function useKavach() {
  const ctx = useContext(KavachContext);
  if (!ctx) {
    throw new Error('useKavach must be used inside KavachProvider');
  }
  return ctx;
}
