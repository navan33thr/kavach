import React, { useMemo, useState } from 'react';
import {
  Users,
  UserPlus,
  Bell,
  ShieldCheck,
  Trash2,
  HeartHandshake,
  Lock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useKavach } from '../context/KavachContext';

const FAMILY_TIPS = [
  {
    audience: 'Elderly Parents',
    tip: 'Set a "Family Code Word" to confirm real emergencies before transferring money.',
  },
  {
    audience: 'Students & Job Seekers',
    tip: 'Never pay registration or laptop deposits for part-time Telegram/WhatsApp tasks.',
  },
  {
    audience: 'First-Time Smartphone Users',
    tip: 'Disable "Install Unknown Apps" in phone settings so WhatsApp `.apk` files cannot install.',
  },
];

export const FamilyShieldPage: React.FC = () => {
  const {
    trustedContacts,
    addTrustedContact,
    removeTrustedContact,
    toggleContactPanicNotify,
    familyAlerts,
    sendFamilyAlert,
  } = useKavach();

  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phone, setPhone] = useState('');
  const [alertSummary, setAlertSummary] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const familySafetyScore = useMemo(() => {
    if (!trustedContacts.length) return 0;
    const sum = trustedContacts.reduce((acc, c) => acc + c.safetyScore, 0);
    return Math.round(sum / trustedContacts.length);
  }, [trustedContacts]);

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !relationship.trim() || !phone.trim()) return;
    addTrustedContact({
      name: name.trim(),
      relationship: relationship.trim(),
      phone: phone.trim(),
      notifyOnPanic: true,
    });
    setName('');
    setRelationship('');
    setPhone('');
  };

  const handleSendSimulatedAlert = () => {
    if (!consentChecked || !alertSummary.trim()) return;
    const recipients = trustedContacts
      .filter((c) => c.notifyOnPanic)
      .map((c) => c.name);
    if (!recipients.length) {
      setFeedback('Enable Panic Alert on at least one contact first.');
      return;
    }

    sendFamilyAlert({
      recipientNames: recipients,
      incidentType: 'User-Authorised Family Safety Alert',
      summary: alertSummary.trim(),
      simulated: true,
    });
    setAlertSummary('');
    setConsentChecked(false);
    setFeedback(
      `Simulated family alert recorded for: ${recipients.join(', ')}. (Demo workflow—no real SMS sent without an external messaging gateway.)`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Family Shield — Trusted Circle Protection
          </h1>
          <p className="text-sm text-kavach-muted">
            Protect parents, relatives, and students with trusted-contact alerts and privacy-preserving safety readiness scores.
          </p>
        </div>

        <div className="kavach-card px-5 py-3 flex items-center gap-3 border-[#55D6BE]/30">
          <ShieldCheck className="w-7 h-7 text-[#55D6BE]" />
          <div>
            <div className="text-[11px] uppercase tracking-wider text-kavach-muted font-semibold">
              Family Safety Score
            </div>
            <div className="text-xl font-extrabold text-[#55D6BE]">
              {familySafetyScore}/100
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-3.5 rounded-xl bg-[#55D6BE]/10 border border-[#55D6BE]/25 text-xs flex items-center gap-2.5">
        <Lock className="w-4 h-4 text-[#55D6BE] shrink-0" />
        <span>
          <strong>Privacy First:</strong> Family Safety Score tracks only completed safety lessons and check-ins—never private chats or messages. Incidents are shared only with your explicit permission.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Trusted Contact + Alert Workflow */}
        <div className="space-y-6">
          <form onSubmit={handleAddContact} className="kavach-card p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-base">
              <UserPlus className="w-4 h-4 text-[#E9B949]" />
              Add Trusted Contact
            </div>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Trusted contact full name"
              placeholder="Full Name (e.g. Suresh Sharma)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
            />
            <input
              type="text"
              required
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              aria-label="Relationship to trusted contact"
              placeholder="Relationship (e.g. Father, Sister)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
            />
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-label="Trusted contact phone number"
              placeholder="Phone Number (+91 ...)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#E9B949] text-[#080D18] font-bold text-sm hover:brightness-110 transition"
            >
              Add to Family Circle
            </button>
          </form>

          {/* Simulated Emergency Alert */}
          <div className="kavach-card p-5 space-y-3 border-[#E9B949]/25">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-base">
                <Bell className="w-4 h-4 text-[#FF5C67]" />
                Authorised Family Alert
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E9B949]/15 text-[#E9B949] font-semibold">
                Simulated Demo
              </span>
            </div>

            <textarea
              rows={3}
              value={alertSummary}
              onChange={(e) => setAlertSummary(e.target.value)}
              placeholder="Describe the suspicious call or message you want your family to be warned about..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-kavach-bg/80 border border-kavach-border text-xs"
            />

            <label className="flex items-start gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 accent-[#55D6BE]"
              />
              <span>
                I give explicit permission to share this summary with my Panic-enabled contacts.
              </span>
            </label>

            <button
              onClick={handleSendSimulatedAlert}
              disabled={!consentChecked || !alertSummary.trim()}
              className="w-full py-2.5 rounded-xl bg-[#FF5C67] text-white font-bold text-xs disabled:opacity-40 hover:brightness-110 transition"
            >
              Send Simulated Family Alert
            </button>

            {feedback && (
              <div className="p-3 rounded-xl bg-[#E9B949]/10 border border-[#E9B949]/30 text-xs text-[#E9B949] flex items-start gap-2">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{feedback}</span>
              </div>
            )}
          </div>
        </div>

        {/* Trusted Circle List + Shared Incident Log */}
        <div className="lg:col-span-2 space-y-6">
          <div className="kavach-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-[#55D6BE]" />
                Trusted Family Circle ({trustedContacts.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {trustedContacts.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-white/[0.025] border border-kavach-border flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm">{c.name}</div>
                      <div className="text-xs text-[#55D6BE]">{c.relationship}</div>
                      <div className="text-xs text-kavach-muted font-mono mt-1">{c.phone}</div>
                    </div>
                    <button
                      onClick={() => removeTrustedContact(c.id)}
                      className="p-1.5 rounded-lg text-kavach-muted hover:text-[#FF5C67] hover:bg-[#FF5C67]/10 transition"
                      aria-label={`Remove ${c.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-kavach-border">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-kavach-muted">
                        Safety Checks ({c.completedChecks}/{c.totalChecks})
                      </span>
                      <span className="font-bold text-[#E9B949]">{c.safetyScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full bg-[#55D6BE] rounded-full"
                        style={{ width: `${c.safetyScore}%` }}
                      />
                    </div>
                    <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
                      <span className="text-kavach-muted">Notify on Panic Mode</span>
                      <input
                        type="checkbox"
                        checked={c.notifyOnPanic}
                        onChange={() => toggleContactPanicNotify(c.id)}
                        className="accent-[#E9B949]"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shared Activity + Tips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="kavach-card p-5 space-y-3">
              <h3 className="font-bold text-base">Shared Family Alert Log</h3>
              {familyAlerts.length === 0 ? (
                <p className="text-xs text-kavach-muted">No alerts shared yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {familyAlerts.map((al) => (
                    <div
                      key={al.id}
                      className="p-3 rounded-xl bg-white/[0.025] border border-kavach-border text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#E9B949]">{al.incidentType}</span>
                        {al.simulated && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-kavach-muted">
                            Simulated
                          </span>
                        )}
                      </div>
                      <p className="text-kavach-text">{al.summary}</p>
                      <div className="text-[11px] text-kavach-muted">
                        To: {al.recipientNames.join(', ')} ·{' '}
                        {new Date(al.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="kavach-card p-5 space-y-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-[#55D6BE]" />
                Family Protection Tips
              </h3>
              <div className="space-y-2.5">
                {FAMILY_TIPS.map((t) => (
                  <div
                    key={t.audience}
                    className="p-3 rounded-xl bg-white/[0.02] border border-kavach-border text-xs space-y-1"
                  >
                    <div className="font-bold text-[#55D6BE] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t.audience}
                    </div>
                    <p className="text-kavach-muted leading-relaxed">{t.tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
