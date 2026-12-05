import type { ScanRecord, TrustedContact } from '../types/kavach';

export const SAMPLE_SCAN_HISTORY: ScanRecord[] = [
  {
    id: 'sample-1',
    timestamp: '2026-12-05T10:15:00+05:30',
    type: 'Message',
    title: 'WhatsApp "Mumbai Cyber Crime" Digital Arrest Notice',
    category: 'Digital Arrest Scam',
    riskScore: 96,
    classification: 'Critical',
    summary: 'Impersonates CBI/Police, alleges Aadhaar misuse in parcel, demands video interrogation and immediate escrow transfer.',
    isSampleData: true,
    reported: true,
  },
  {
    id: 'sample-2',
    timestamp: '2026-12-05T08:40:00+05:30',
    type: 'URL',
    title: 'hxxps://sbi-kyc-update-verify[.]xyz/login',
    category: 'Bank KYC Phishing',
    riskScore: 91,
    classification: 'Critical',
    summary: 'Lookalike SBI domain on high-abuse .xyz TLD requesting PAN and OTP credentials.',
    isSampleData: true,
    reported: true,
  },
  {
    id: 'sample-3',
    timestamp: '2026-12-04T19:22:00+05:30',
    type: 'Voice',
    title: 'Urgent Relative Hospital Transfer Call (Sample)',
    category: 'Family Emergency Voice Scam',
    riskScore: 84,
    classification: 'High Risk',
    summary: 'High-urgency speech requesting immediate UPI transfer without verifying via saved family contact.',
    isSampleData: true,
    reported: false,
  },
  {
    id: 'sample-4',
    timestamp: '2026-12-04T14:10:00+05:30',
    type: 'Message',
    title: 'Telegram Part-Time Hotel Review Job Offer',
    category: 'Task / Job Scam',
    riskScore: 78,
    classification: 'High Risk',
    summary: 'Promises ₹5,000/day for rating tasks followed by prepaid "merchant task" deposit requirement.',
    isSampleData: true,
    reported: false,
  },
  {
    id: 'sample-5',
    timestamp: '2026-12-03T17:05:00+05:30',
    type: 'URL',
    title: 'https://www.incometax.gov.in',
    category: 'Official Portal Check',
    riskScore: 8,
    classification: 'Low Structural Risk',
    summary: 'Matches official Indian government domain structure with zero spoofing anomalies detected.',
    isSampleData: true,
    reported: false,
  },
  {
    id: 'sample-6',
    timestamp: '2026-12-02T11:30:00+05:30',
    type: 'Message',
    title: 'Electricity Bill Disconnection Warning SMS',
    category: 'Utility Impersonation',
    riskScore: 82,
    classification: 'High Risk',
    summary: 'Threatens power cut within 2 hours unless caller is contacted on personal mobile number.',
    isSampleData: true,
    reported: true,
  },
];

export const SAMPLE_TRUSTED_CONTACTS: TrustedContact[] = [
  {
    id: 'fc-1',
    name: 'Meera Sharma',
    relationship: 'Mother (Senior Protection)',
    phone: '+91 98XXX XX410',
    email: 'meera.family@example.com',
    safetyScore: 88,
    completedChecks: 4,
    totalChecks: 5,
    notifyOnPanic: true,
  },
  {
    id: 'fc-2',
    name: 'Rohan Sharma',
    relationship: 'Brother (Primary Responder)',
    phone: '+91 97XXX XX892',
    email: 'rohan.family@example.com',
    safetyScore: 95,
    completedChecks: 5,
    totalChecks: 5,
    notifyOnPanic: true,
  },
  {
    id: 'fc-3',
    name: 'Ananya Verma',
    relationship: 'Daughter (Student)',
    phone: '+91 96XXX XX215',
    safetyScore: 76,
    completedChecks: 3,
    totalChecks: 5,
    notifyOnPanic: false,
  },
];

export const DAILY_CYBER_TIPS = [
  {
    title: 'Law Enforcement Never Conducts "Digital Arrests"',
    tip: 'Indian Police, CBI, ED, and Customs never interrogate citizens over WhatsApp or Skype video calls, and never ask for money to "verify" or "clear" your bank account.',
    tag: 'Digital Arrest Defence',
  },
  {
    title: 'Never Enter a UPI PIN to Receive Money',
    tip: 'Your UPI PIN is ONLY needed to send money out of your bank account. If someone sends you a QR code or collect request claiming you will "receive" a refund or prize, decline immediately.',
    tag: 'UPI Safety',
  },
  {
    title: 'The Padlock Icon (HTTPS) Does Not Mean Safe',
    tip: 'Almost 90% of modern phishing sites use HTTPS encryption. Always inspect the exact root domain spelling before typing any password or Aadhaar number.',
    tag: 'Link Hygiene',
  },
  {
    title: 'Pause & Call Back on Saved Family Numbers',
    tip: 'If a frantic caller sounds like a relative in an accident or jail, hang up and dial the number already saved in your contacts.',
    tag: 'Voice Scam Defence',
  },
];

export const SCAM_EXAMPLES = [
  {
    id: 'ex-digital-arrest',
    label: 'Digital Arrest Notice',
    sourceType: 'digital_arrest',
    text: 'URGENT NOTICE FROM MUMBAI CYBER CRIME & CBI: An illegal FedEx parcel containing 5 passports and MDMA drugs linked to your Aadhaar number has been seized at customs. An arrest warrant is issued under Money Laundering Act. Stay on Skype video call right now, DO NOT tell any family member, and transfer ₹48,500 refundable RBI verification deposit within 45 minutes to avoid immediate digital arrest.',
  },
  {
    id: 'ex-bank-kyc',
    label: 'Fake Bank KYC SMS',
    sourceType: 'bank_notification',
    text: 'Dear Customer, your SBI YONO account will be BLOCKED today at 6:00 PM due to pending PAN KYC verification. Update immediately at https://sbi-kyc-update-verify.xyz/pan-otp or share the 6-digit OTP sent to your mobile to prevent permanent freeze.',
  },
  {
    id: 'ex-job-scam',
    label: 'Telegram Job Offer',
    sourceType: 'job_offer',
    text: 'Congratulations! Amazon HR Department selected you for Part-Time Work From Home role. Earn ₹4,500 to ₹8,000 daily just by rating products on Telegram. Join VIP task group and pay ₹1,200 refundable registration fee via UPI to activate your first withdrawal.',
  },
  {
    id: 'ex-courier',
    label: 'Courier Fee Trap',
    sourceType: 'whatsapp',
    text: 'India Post: Your parcel could not be delivered due to incomplete address. Update details within 12 hours at http://indiapost-track-confirm.top/pay and pay ₹25 redelivery charge via debit card.',
  },
  {
    id: 'ex-benign',
    label: 'Normal Family Text',
    sourceType: 'whatsapp',
    text: 'Hi Maa, reached Pune safely! Will call you after dinner around 8:30 PM. Don’t forget to take your evening BP tablet.',
  },
];

export const SAMPLE_VOICE_SCENARIOS = [
  {
    id: 'voice-family-emergency',
    title: 'Fictional Scenario: Urgent Relative Hospital Call',
    category: 'Family Emergency Voice Scam',
    durationSeconds: 18,
    transcript:
      'Mom please listen carefully, my phone fell and broke so I am calling from a nurse number! I met with a minor bike accident near the highway and the hospital will not start treatment without ₹35,000 advance right now. Please don’t call dad yet, he will panic—just send it to this UPI ID immediately!',
    toneProfile: 'panicked',
  },
  {
    id: 'voice-trai-police',
    title: 'Fictional Scenario: TRAI & Fake Police Threat',
    category: 'Authority Impersonation Call',
    durationSeconds: 22,
    transcript:
      'This is automated compliance alert from Telecom Regulatory Authority. Your mobile number will be disconnected within 2 hours due to illegal harassment complaints. Press 1 to speak with Delhi Cyber Crime officer immediately. Stay on the line and do not disconnect or a warrant will be dispatched.',
    toneProfile: 'authoritative',
  },
  {
    id: 'voice-bank-otp',
    title: 'Fictional Scenario: Bank Fraud Department Trick',
    category: 'OTP Social Engineering Call',
    durationSeconds: 16,
    transcript:
      'Good morning sir, calling from HDFC Fraud Prevention Desk. Someone just tried to swipe ₹24,999 from your card in Delhi. To block this transaction immediately, tell me the 6-digit cancellation OTP you just received on SMS within 30 seconds.',
    toneProfile: 'urgent',
  },
];

export const THREAT_INTELLIGENCE_CHART_DATA = {
  dailyThreats: [
    { day: 'Mon', detected: 14, blocked: 13 },
    { day: 'Tue', detected: 19, blocked: 18 },
    { day: 'Wed', detected: 12, blocked: 12 },
    { day: 'Thu', detected: 26, blocked: 24 },
    { day: 'Fri', detected: 22, blocked: 21 },
    { day: 'Sat', detected: 31, blocked: 29 },
    { day: 'Sun', detected: 24, blocked: 23 },
  ],
  categoryBreakdown: [
    { name: 'Digital Arrest', count: 38, color: '#FF5C67' },
    { name: 'Bank / KYC', count: 44, color: '#E9B949' },
    { name: 'Job / Task', count: 29, color: '#55D6BE' },
    { name: 'Voice / Family', count: 19, color: '#818CF8' },
    { name: 'Investment', count: 22, color: '#F472B6' },
  ],
};

export interface ScamIntelCategory {
  id: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium';
  reportType: 'Verified Pattern Advisory' | 'Educational Threat Profile';
  howItWorks: string;
  warningSigns: string[];
  exampleScenario: string;
  whatScammersWant: string;
  protectionSteps: string[];
}

export const SCAM_INTELLIGENCE_LIBRARY: ScamIntelCategory[] = [
  {
    id: 'digital-arrest',
    title: 'Digital Arrest Scams',
    severity: 'Critical',
    reportType: 'Verified Pattern Advisory',
    howItWorks:
      'Scammers impersonate police, CBI, NCB, or Customs over WhatsApp/Skype video calls, claiming your Aadhaar or parcel is tied to a crime. They keep victims isolated on video for hours under fake "digital arrest" until money is transferred.',
    warningSigns: [
      'Video call from a WhatsApp number showing fake police uniform or station backdrop',
      'Claims of illegal FedEx/DHL parcel with drugs or passports',
      'Order to stay on video call and NOT inform family or lawyers',
      'Demand for "RBI verification" or "escrow settlement" transfer',
    ],
    exampleScenario:
      'Educational Example: Caller claims a parcel sent to Taiwan in your name contained narcotics and demands ₹1.5 lakh to "verify your bank balance" with RBI.',
    whatScammersWant: 'Large bank transfers via RTGS/IMPS/UPI under extreme psychological fear.',
    protectionSteps: [
      'Know the law: Indian agencies NEVER conduct "digital arrest" or video-call interrogations.',
      'Hang up immediately—no warrant is enforced over WhatsApp.',
      'Report suspicious numbers on Chakshu (sancharsaathi.gov.in) or call 1930.',
    ],
  },
  {
    id: 'fake-police-cbi',
    title: 'Fake Police & CBI Calls',
    severity: 'Critical',
    reportType: 'Verified Pattern Advisory',
    howItWorks:
      'Often starts with an automated IVR call pretending to be TRAI or a courier company before transferring to a fake "IPS officer" or "CBI inspector" who sends forged arrest documents with official-looking emblems.',
    warningSigns: [
      'IVR message threatening SIM disconnection in 2 hours',
      'Forged PDF warrants sent over WhatsApp',
      'Fake police station background noise during voice/video call',
    ],
    exampleScenario:
      'Educational Example: "Your Aadhaar was used to open 14 illegal SIM cards in Mumbai; appear before DCP immediately on video."',
    whatScammersWant: 'Confidential bank account balances, Aadhaar copies, and coerced transfers.',
    protectionSteps: [
      'Never share Aadhaar/PAN images on unknown WhatsApp chats.',
      'Visit your nearest physical police station if you ever want to verify a genuine notice.',
    ],
  },
  {
    id: 'bank-kyc',
    title: 'Bank & KYC Fraud',
    severity: 'High',
    reportType: 'Verified Pattern Advisory',
    howItWorks:
      'SMS or WhatsApp alerts threaten imminent account suspension or debit card blocking unless you click a lookalike URL or install an `.apk` file to update KYC/PAN.',
    warningSigns: [
      'Shortened or lookalike URLs (e.g. sbi-kyc-update.xyz)',
      'Threat that account closes "tonight" or "within 2 hours"',
      'Attachment of `.apk` Android installation files via WhatsApp',
    ],
    exampleScenario:
      'Educational Example: "Dear SBI User, your YONO access expires today. Update PAN at bit.ly/sbi-kyc-now."',
    whatScammersWant: 'Netbanking credentials, OTPs, debit card CVV, or malicious APK access to read SMS.',
    protectionSteps: [
      'Never install `.apk` files sent on WhatsApp.',
      'Update KYC only inside your bank’s official Play Store/App Store app or branch.',
    ],
  },
  {
    id: 'courier-scam',
    title: 'Courier & Delivery Scams',
    severity: 'High',
    reportType: 'Educational Threat Profile',
    howItWorks:
      'Fake SMS messages from India Post, BlueDart, or FedEx claim a parcel cannot be delivered without paying a tiny ₹15–₹50 address verification fee—capturing full card details on a phishing page.',
    warningSigns: [
      'Tiny "redelivery fee" request from an unrequested shipment',
      'Non-official domain like indiapost-track.top',
      'Immediate request for credit/debit card + OTP',
    ],
    exampleScenario:
      'Educational Example: SMS asks for ₹25 customs clearance fee via card; victim is actually charged ₹49,000 on an international OTP prompt.',
    whatScammersWant: 'Full debit/credit card numbers and high-value transaction OTPs.',
    protectionSteps: [
      'Track parcels only on the official courier website you visited manually.',
      'Check the exact INR amount inside every bank OTP SMS before typing it.',
    ],
  },
  {
    id: 'job-scam',
    title: 'Fake Job & Task Scams',
    severity: 'High',
    reportType: 'Verified Pattern Advisory',
    howItWorks:
      'Victims receive WhatsApp messages offering easy daily income for liking YouTube videos or reviewing hotels. Small initial payouts build trust before "prepaid merchant tasks" lock larger deposits.',
    warningSigns: [
      'Moving quickly from WhatsApp to Telegram groups',
      'Small ₹150–₹500 initial payout followed by ₹5,000–₹50,000 "VIP task" deposits',
      'Fake HR letters demanding "laptop security deposit" or "training fee"',
    ],
    exampleScenario:
      'Educational Example: Recruiter asks for ₹2,400 "document verification fee" for a guaranteed WFH data-entry offer.',
    whatScammersWant: 'Escalating prepaid deposits under the sunk-cost fallacy.',
    protectionSteps: [
      'Real employers pay you—they NEVER ask you to deposit money to unlock salary or tasks.',
      'Verify recruiters via official company career portals.',
    ],
  },
  {
    id: 'investment-scam',
    title: 'Investment & Pig-Butchering Scams',
    severity: 'Critical',
    reportType: 'Verified Pattern Advisory',
    howItWorks:
      'WhatsApp/Telegram "VIP stock tip" groups use fake celebrity/analyst profiles and counterfeit trading apps showing fabricated profits to lure victims into depositing life savings.',
    warningSigns: [
      'Guaranteed 15%–30% weekly returns or "institutional IPO allotment"',
      'App downloaded via direct link instead of official app stores',
      'Demands for "withdrawal tax" when trying to cash out profits',
    ],
    exampleScenario:
      'Educational Example: Dashboard shows ₹12 lakh profit on ₹2 lakh invested, but demands ₹1.8 lakh "SEBI release tax" to withdraw.',
    whatScammersWant: 'Repeated large transfers to mule bank accounts.',
    protectionSteps: [
      'Only invest through SEBI-registered brokers verified on sebi.gov.in.',
      'Never trust screenshots of profits in WhatsApp groups.',
    ],
  },
  {
    id: 'ai-voice-cloning',
    title: 'AI Voice Cloning & Family Emergency',
    severity: 'High',
    reportType: 'Educational Threat Profile',
    howItWorks:
      'Scammers harvest short voice clips from social media or greeting voicemails and combine them with panic scripts ("Mom, I had an accident") or noisy phone lines to demand urgent UPI transfers.',
    warningSigns: [
      'Calling from an unfamiliar number claiming primary phone broke',
      'Extreme panic, background sirens, and refusal to let you call back',
      'Insistence on immediate UPI transfer to a third-party "hospital/lawyer" ID',
    ],
    exampleScenario:
      'Educational Example: A 5-second cloned voice asks grandparents for ₹30,000 bail money while begging them not to tell parents.',
    whatScammersWant: 'Instant emotional override before family verification happens.',
    protectionSteps: [
      'Establish a private family safety word for true emergencies.',
      'Always hang up and call the relative’s saved phone number directly.',
    ],
  },
  {
    id: 'phishing-websites',
    title: 'Phishing & Lookalike Websites',
    severity: 'High',
    reportType: 'Educational Threat Profile',
    howItWorks:
      'Fraudulent domains swap letters (`0` for `o`, `rn` for `m`) or add `-verify`/`-support` to brand names, using HTTPS certificates to appear trustworthy in mobile browsers.',
    warningSigns: [
      'Domain does not match official root domain (e.g. `paytm-helpdesk.click`)',
      'Sponsored search ads impersonating airline/hotel customer care numbers',
      'Urgent countdown timers on the webpage',
    ],
    exampleScenario:
      'Educational Example: Searching "bank customer care" yields a fake helpline ad that guides callers to a remote-access phishing page.',
    whatScammersWant: 'Passwords, PINs, card numbers, and remote screen control.',
    protectionSteps: [
      'Inspect suspicious URLs in KAVACH Link Inspector before opening.',
      'Bookmark official banking and government portals.',
    ],
  },
  {
    id: 'otp-theft',
    title: 'OTP Theft & Screen-Sharing Traps',
    severity: 'Critical',
    reportType: 'Verified Pattern Advisory',
    howItWorks:
      'Callers trick users into reading out an SMS OTP ("to cancel a wrong debit" or "claim cashback") or installing AnyDesk/TeamViewer so attackers watch OTP notifications arrive in real time.',
    warningSigns: [
      'Asking you to install AnyDesk, TeamViewer, QuickSupport, or RustDesk',
      'Claiming an OTP is needed to "reverse" or "receive" money',
      'Asking you to dial call-forwarding USSD codes (`*401*` or `*21*`)',
    ],
    exampleScenario:
      'Educational Example: Caller pretends to be a marketplace buyer and asks you to scan a QR code + share OTP to receive ₹8,000.',
    whatScammersWant: 'Live session takeover of banking apps and SMS OTP interception.',
    protectionSteps: [
      'Never install remote-support apps for strangers.',
      'Never dial unknown `*401*` call-forwarding codes.',
    ],
  },
  {
    id: 'romance-scam',
    title: 'Romance & Trust Manipulation Scams',
    severity: 'Medium',
    reportType: 'Educational Threat Profile',
    howItWorks:
      'Fake profiles on dating apps or social media build weeks of emotional attachment before inventing a sudden customs fee, medical crisis, or "guaranteed crypto" opportunity.',
    warningSigns: [
      'Avoids live unscripted video calls for weeks with excuses',
      'Professes deep affection unusually fast ("love bombing")',
      'Sudden emergency requiring gift cards, crypto, or customs fee',
    ],
    exampleScenario:
      'Educational Example: Online acquaintance claims they sent you an expensive gift parcel now stuck at Delhi Airport customs needing ₹42,000.',
    whatScammersWant: 'Sustained financial extraction masked by emotional trust.',
    protectionSteps: [
      'Never send money or gift cards to someone you have never met in person.',
      'Talk openly with a trusted friend before making any financial transfer.',
    ],
  },
];
