import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  OctagonAlert,
  PhoneOff,
  PhoneCall,
  Users,
  FileWarning,
  CheckCircle2,
  Circle,
  Download,
  Volume2,
  ShieldAlert,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';

const PANIC_STEPS = [
  {
    step: 1,
    title: 'STOP',
    icon: OctagonAlert,
    instruction:
      'Do NOT transfer money, scan any QR code, share OTPs, ATM PIN, passwords, or install screen-sharing apps (AnyDesk / TeamViewer).',
  },
  {
    step: 2,
    title: 'DISCONNECT',
    icon: PhoneOff,
    instruction:
      'End the suspicious phone call, WhatsApp video call, or chat immediately if it is safe to do so. Do not listen to threats of "digital arrest".',
  },
  {
    step: 3,
    title: 'VERIFY',
    icon: PhoneCall,
    instruction:
      'Contact your bank, relative, or claimed authority using an independently verified official number (from the back of your debit card or saved contacts).',
  },
  {
    step: 4,
    title: 'ALERT',
    icon: Users,
    instruction:
      'Notify a trusted family member right now so you are not isolated or pressured alone.',
  },
  {
    step: 5,
    title: 'REPORT',
    icon: FileWarning,
    instruction:
      'In India, immediately call the National Cyber Crime Helpline 1930 or file an official complaint at cybercrime.gov.in (and report scam numbers at Chakshu / sancharsaathi.gov.in).',
  },
];

export const PanicModePage: React.FC = () => {
  const {
    trustedContacts,
    sendFamilyAlert,
    savePanicIncident,
    setActiveTab,
  } = useKavach();

  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [suspiciousPhone, setSuspiciousPhone] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [incidentNotes, setIncidentNotes] = useState('');
  const [authoriseFamilyAlert, setAuthoriseFamilyAlert] = useState(false);
  const [helpBannerActive, setHelpBannerActive] = useState(false);
  const [alertSentStatus, setAlertSentStatus] = useState<string | null>(null);
  const [savedStatus, setSavedStatus] = useState(false);

  const toggleStep = (num: number) => {
    setCompletedSteps((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]
    );
  };

  const speakCalmInstructions = () => {
    setHelpBannerActive(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance(
        'Stop. Take a deep breath. Do not send any money or share any OTP. Hang up the suspicious call right now. Real police never arrest you on video call. Call a trusted family member or dial 1930 for official cybercrime help.'
      );
      msg.rate = 0.92;
      window.speechSynthesis.speak(msg);
    }
  };

  const handleNotifyFamily = () => {
    if (!authoriseFamilyAlert) return;
    const targets = trustedContacts.filter((c) => c.notifyOnPanic);
    const names = targets.length
      ? targets.map((c) => c.name)
      : trustedContacts.slice(0, 1).map((c) => c.name);

    if (!names.length) {
      setAlertSentStatus('No trusted contacts configured yet. Add one in Family Shield.');
      return;
    }

    sendFamilyAlert({
      recipientNames: names,
      incidentType: 'Panic Mode Emergency Alert',
      summary: `User requested immediate family support.${
        suspiciousPhone ? ` Caller: ${suspiciousPhone}.` : ''
      }${paymentAmount ? ` Amount at risk: ${paymentAmount}.` : ''} ${
        incidentNotes ? `Notes: ${incidentNotes}` : ''
      }`.trim(),
      simulated: true,
    });
    setAlertSentStatus(
      `DEMO ALERT LOGGED: Authorised alert prepared for ${names.join(', ')}. (Please also call/WhatsApp them directly.)`
    );
  };

  const handleSaveAndDownloadReport = () => {
    savePanicIncident({
      suspiciousPhone,
      paymentAmount,
      notes: incidentNotes,
      completedSteps,
    });
    setSavedStatus(true);

    const content = [
      'KAVACH — EMERGENCY INCIDENT REPORT DRAFT',
      `Timestamp: ${new Date().toLocaleString()}`,
      `Suspicious Phone / Handle: ${suspiciousPhone || 'Not provided'}`,
      `Payment Amount Involved / Demanded: ${paymentAmount || 'None / Not provided'}`,
      `Completed Safety Steps: ${completedSteps.join(', ') || 'None checked'}`,
      '',
      '--- INCIDENT TIMELINE & NOTES ---',
      incidentNotes || 'No notes entered.',
      '',
      '--- OFFICIAL INDIA REPORTING CHANNELS ---',
      '1. National Cyber Crime Helpline: Dial 1930',
      '2. Online Portal: https://cybercrime.gov.in',
      '3. Report Fraud Calls/SMS (Chakshu): https://sancharsaathi.gov.in',
      '4. Contact your bank fraud helpline immediately to freeze compromised cards/UPI.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kavach-panic-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Full-Focus Red Emergency Header */}
      <motion.section
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border-2 border-[#FF5C67]/60 bg-gradient-to-br from-[#230B12] via-[#130910] to-[#080D18] p-6 md:p-8 shadow-glow-danger"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5C67]/20 border border-[#FF5C67]/50 text-[#FF5C67] text-xs font-extrabold uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 animate-pulse" />
              EMERGENCY INTERVENTION MODE
            </div>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FF5C67] text-white flex items-center justify-center font-black text-xl tracking-wider shadow-glow-danger shrink-0">
                STOP
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Pause Everything. You Are Safe Here.
                </h1>
                <p className="text-sm text-rose-200/80 mt-1">
                  Do not send money, share OTPs, or stay on a threatening video call. Follow these 5 calm steps one by one.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              onClick={speakCalmInstructions}
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-[#FF5C67] text-white font-black text-base shadow-glow-danger hover:brightness-110 transition"
            >
              <Volume2 className="w-5 h-5" />
              I NEED HELP RIGHT NOW
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-xs hover:bg-white/15 transition"
            >
              Talk Calmly with KAVACH AI
            </button>
          </div>
        </div>

        {helpBannerActive && (
          <div className="mt-5 p-4 rounded-xl bg-black/50 border border-[#FF5C67]/50 text-sm text-white space-y-2">
            <div className="font-bold text-[#FF5C67]">
              IMMEDIATE ACTION GUIDE (READ ALOUD / EASY VIEW):
            </div>
            <p>
              1. <strong>Hang up the phone right now.</strong> Even if they say "police" or "arrest", real police NEVER arrest anyone on WhatsApp or video call.
            </p>
            <p>
              2. <strong>Call 1930</strong> from your phone if money was transferred, and call your bank helpline on the back of your card.
            </p>
          </div>
        )}
      </motion.section>

      {/* Honest Limitation Notice */}
      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-kavach-border text-xs text-kavach-muted flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#E9B949] shrink-0 mt-0.5" />
        <span>
          <strong>Transparency Notice:</strong> KAVACH does not automatically freeze bank accounts, block payments, or file police reports on your behalf. Use the steps and official links below to act immediately.
        </span>
      </div>

      {/* 5-Step Emergency Checklist */}
      <section className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {PANIC_STEPS.map((item) => {
          const Icon = item.icon;
          const done = completedSteps.includes(item.step);
          return (
            <button
              key={item.step}
              onClick={() => toggleStep(item.step)}
              className={`text-left rounded-2xl p-4 border transition flex flex-col justify-between ${
                done
                  ? 'bg-[#55D6BE]/10 border-[#55D6BE]/50'
                  : 'bg-kavach-card border-[#FF5C67]/25 hover:border-[#FF5C67]/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#FF5C67]">
                    STEP {item.step}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-[#55D6BE]" />
                  ) : (
                    <Circle className="w-5 h-5 text-kavach-muted" />
                  )}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4 text-[#E9B949] shrink-0" />
                  <h2 className="font-extrabold text-base">{item.title}</h2>
                </div>
                <p className="text-xs text-kavach-muted leading-relaxed">{item.instruction}</p>
              </div>
              <div className="mt-4 text-[11px] font-semibold text-[#55D6BE]">
                {done ? 'Completed ✓' : 'Tap to mark done'}
              </div>
            </button>
          );
        })}
      </section>

      {/* Incident Notes + Trusted Contact Alert + Official India Cybercrime Channels */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="kavach-card p-6 space-y-4">
          <h3 className="font-bold text-lg">Incident Details & Report Preparation</h3>
          <p className="text-xs text-kavach-muted">
            Record key details while fresh so you have everything ready for your bank or 1930 cybercrime complaint.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-kavach-muted mb-1">
                Suspicious Phone / UPI / Handle
              </label>
              <input
                type="text"
                value={suspiciousPhone}
                onChange={(e) => setSuspiciousPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX or scam@upi"
                className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-kavach-muted mb-1">
                Payment Amount (Demanded or Lost)
              </label>
              <input
                type="text"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="e.g. ₹48,500 or None"
                className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-kavach-muted mb-1">
              Incident Timeline & Notes
            </label>
            <textarea
              rows={4}
              value={incidentNotes}
              onChange={(e) => setIncidentNotes(e.target.value)}
              placeholder="Write what happened, exact time, bank/UPI transaction reference ID if any..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSaveAndDownloadReport}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E9B949] text-[#080D18] font-bold text-xs hover:brightness-110 transition"
            >
              <Download className="w-4 h-4" />
              Save & Download Incident Draft
            </button>
            {savedStatus && (
              <span className="text-xs text-[#55D6BE] font-semibold">
                Saved & downloaded!
              </span>
            )}
          </div>
        </div>

        {/* Trusted Contact Notification & Official Reporting */}
        <div className="space-y-6">
          <div className="kavach-card p-6 space-y-4">
            <h3 className="font-bold text-lg">Alert Trusted Family Circle</h3>
            <p className="text-xs text-kavach-muted">
              Configured panic contacts ({trustedContacts.filter((c) => c.notifyOnPanic).length}):{' '}
              {trustedContacts
                .filter((c) => c.notifyOnPanic)
                .map((c) => c.name)
                .join(', ') || 'None selected'}
            </p>

            <label className="flex items-start gap-2.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={authoriseFamilyAlert}
                onChange={(e) => setAuthoriseFamilyAlert(e.target.checked)}
                className="mt-0.5 accent-[#E9B949]"
              />
              <span>
                I explicitly authorise sharing these incident notes with my selected trusted contacts (simulated demo notification log).
              </span>
            </label>

            <button
              onClick={handleNotifyFamily}
              disabled={!authoriseFamilyAlert}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5C67] text-white font-bold text-xs disabled:opacity-40 hover:brightness-110 transition"
            >
              <Users className="w-4 h-4" />
              Send Authorised Family Alert
            </button>

            {alertSentStatus && (
              <div className="p-3 rounded-xl bg-[#55D6BE]/10 border border-[#55D6BE]/30 text-xs text-[#55D6BE]">
                {alertSentStatus}
              </div>
            )}
          </div>

          <div className="kavach-card p-6 space-y-3 border-[#E9B949]/30">
            <h3 className="font-bold text-lg">Official India Cybercrime Channels</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-kavach-border">
                <div className="text-kavach-muted">National Helpline</div>
                <div className="text-2xl font-black text-[#E9B949] mt-0.5">1930</div>
                <div className="text-kavach-muted mt-1">24×7 Financial Fraud Reporting</div>
              </div>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-xl bg-white/[0.03] border border-kavach-border hover:border-[#55D6BE]/50 transition flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-kavach-muted">Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#55D6BE]" />
                </div>
                <div className="font-bold text-sm text-[#55D6BE] mt-1">cybercrime.gov.in</div>
                <div className="text-kavach-muted mt-1">National Cyber Crime Portal</div>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
