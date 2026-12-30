import { DivisionListings } from '../components/DivisionListings';
import { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { CONSULTING_DISCIPLINES, MEDIA } from '../data/catalog';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { createEnquiryRecord } from '../lib/db';
import type { UserProfile } from '../types/domain';

interface ConsultingPageProps {
  user: UserProfile | null;
}

export function ConsultingPage({ user }: ConsultingPageProps) {
  const [selectedService, setSelectedService] = useState(CONSULTING_DISCIPLINES[0].title);
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      setStatus({ type: 'err', text: 'Please complete your name, email, and engagement brief.' });
      return;
    }
    setBusy(true);
    try {
      const id = await createEnquiryRecord({
        userId: user?.uid || 'guest',
        fullName,
        email,
        phone,
        division: 'Business Consulting',
        subject: selectedService,
        message,
      });
      setMessage('');
      setStatus({
        type: 'ok',
        text: `Advisory request saved (Ref: ${id}). Our consulting desk will respond with proposed session times.`,
      });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save consultation request.',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#070707] min-h-screen">
      <section className="relative py-20 border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={MEDIA.heroExecutive}
            alt="Executive strategy advisory"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070707]/85 via-[#070707]/90 to-[#070707]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.22em] text-[#DFBE73] uppercase mb-3">
            Advisory Practice
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] mb-4 max-w-3xl">
            Business Consulting & Applied Leadership Psychology
          </h1>
          <p className="text-base text-[#BEB8AA] max-w-2xl leading-relaxed">
            Seven focused advisory disciplines built for real estate developers, growing enterprises, commercial sales organizations, and private wealth holders.
          </p>
        </div>
      </section>

      <DivisionListings division="consulting" />

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 divide-y divide-white/10 border-t border-b border-white/10">
          {CONSULTING_DISCIPLINES.map((item) => (
            <div key={item.index} className="py-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs text-[#C8A24D]">{item.index}.</span>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#F6F4EE] mt-1 mb-2">
                    {item.title}
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setSelectedService(item.title);
                    document.getElementById('consult-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-medium text-[#DFBE73] hover:text-[#F6F4EE] whitespace-nowrap shrink-0 mt-2 cursor-pointer"
                >
                  Request Brief
                </button>
              </div>
              <p className="text-sm text-[#BEB8AA] leading-relaxed mb-4">{item.summary}</p>
              <p className="text-xs text-[#D5CFC2]">
                {item.outcomes.join('  ·  ')}
              </p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div id="consult-form" className="sticky top-24 bg-[#0E0E0E] border border-[#C8A24D]/30 p-7">
            <h2 className="font-display text-3xl text-[#F6F4EE] mb-1">Book Advisory Session</h2>
            <p className="text-xs text-[#BEB8AA] mb-6">
              All enquiries are stored securely in Firestore for executive follow-up.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Practice Area</label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
                >
                  {CONSULTING_DISCIPLINES.map((d) => (
                    <option key={d.index} value={d.title}>{d.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Chinedu Balogun"
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Project or Mandate Summary</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your organization, strategic goal, or timeline..."
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
                />
              </div>

              {status && (
                <div
                  className={`p-3 border text-xs flex items-start gap-2 ${
                    status.type === 'ok'
                      ? 'bg-[#141A12] border-[#C8A24D]/40 text-[#E8CE8B]'
                      : 'bg-red-950/50 border-red-500/30 text-red-200'
                  }`}
                >
                  {status.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#DFBE73]" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full gold-button py-3 text-sm font-semibold rounded-sm disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Submitting...' : 'Submit Consultation Request'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
