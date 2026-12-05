export type NavSection =
  | 'overview'
  | 'scanner'
  | 'links'
  | 'voiceguard'
  | 'chat'
  | 'panic'
  | 'family'
  | 'intelligence'
  | 'simulator'
  | 'reports'
  | 'settings';

export type RiskClassification =
  | 'Safe'
  | 'Low Structural Risk'
  | 'Suspicious'
  | 'High Risk'
  | 'Critical';

export type AnalysisMode = 'live_ai' | 'demo' | 'deterministic_inspector';

export interface ScamIndicator {
  name: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  explanation: string;
}

export interface SuspiciousPhrase {
  phrase: string;
  reason: string;
  category: string;
}

export interface ManipulationTactic {
  tactic: string;
  score: number;
  description: string;
}

export interface ScamAnalysisResult {
  mode: AnalysisMode;
  demoNotice?: string;
  sourceType: string;
  riskScore: number;
  classification: RiskClassification;
  scamCategory: string;
  summary: string;
  indicators: ScamIndicator[];
  suspiciousPhrases: SuspiciousPhrase[];
  manipulationTactics: ManipulationTactic[];
  recommendedActions: string[];
  verificationChecklist: string[];
  confidence: 'Low' | 'Medium' | 'High';
  limitations: string;
  localizedExplanation?: string;
}

export interface UrlAnomaly {
  type: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  detail: string;
}

export interface LinkInspectionResult {
  mode: AnalysisMode;
  url: string;
  riskScore: number;
  classification: RiskClassification;
  domainInfo: {
    scheme: string;
    isHttps: boolean;
    hostname: string;
    rootDomain: string;
    subdomains: string[];
    tld: string;
    path: string;
    queryParams: string[];
    resolvedIps: string[];
    ssrfBlocked: boolean;
    ssrfReason: string | null;
  };
  probeResult: {
    probed: boolean;
    statusCode?: number;
    hasRedirect?: boolean;
    redirectLocation?: string | null;
    serverHeader?: string | null;
    contentType?: string | null;
    error?: string;
    note?: string;
  };
  safeBrowsing: {
    configured: boolean;
    status: string;
    matches: Array<{ threatType?: string }>;
  };
  anomalies: UrlAnomaly[];
  summary: string;
  recommendations: string[];
  httpsDisclaimer: string;
}

export interface VoiceAnalysisResult {
  mode: AnalysisMode;
  demoNotice?: string;
  durationSeconds: number;
  scenarioTitle?: string;
  transcript: string;
  riskScore: number;
  classification: RiskClassification;
  linguisticSummary: string;
  suspiciousStatements: Array<{ quote: string; concern: string }>;
  manipulationIndicators: Array<{ indicator: string; level: string; detail: string }>;
  syntheticVoiceAssessment: {
    biometricDetectorAvailable: boolean;
    status: string;
    note: string;
  };
  recommendedNextSteps: string[];
  limitations: string;
}

export interface ScanRecord {
  id: string;
  timestamp: string;
  type: 'Message' | 'URL' | 'Voice';
  title: string;
  category: string;
  riskScore: number;
  classification: RiskClassification;
  summary: string;
  isSampleData?: boolean;
  reported?: boolean;
  rawInput?: string;
}

export interface TrustedContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  safetyScore: number;
  completedChecks: number;
  totalChecks: number;
  notifyOnPanic: boolean;
}

export interface FamilyAlert {
  id: string;
  timestamp: string;
  recipientNames: string[];
  incidentType: string;
  summary: string;
  simulated: boolean;
}

export interface PanicIncidentNote {
  id: string;
  timestamp: string;
  suspiciousPhone: string;
  paymentAmount: string;
  notes: string;
  completedSteps: number[];
}

export interface AppSettings {
  userName: string;
  theme: 'dark' | 'light';
  accessibilityMode: boolean;
  language: 'en' | 'hi' | 'ta' | 'te';
  highRiskAlerts: boolean;
  familyNotifications: boolean;
  dailyAwarenessTip: boolean;
  storeHistoryLocally: boolean;
}

export interface ApiHealthStatus {
  status: string;
  mode: 'live_ai' | 'demo';
  geminiConfigured: boolean;
  safeBrowsingConfigured: boolean;
  model: string;
  reachable: boolean;
}

export interface DemoScenarioLaunch {
  id: 'digital-arrest' | 'family-voice' | 'fake-kyc';
  targetTab: NavSection;
  autoRun: boolean;
  nonce: number;
}
