import { useState } from 'react';
import { CheckCircle2, AlertCircle, MapPin, Mail, Clock } from 'lucide-react';
import { createEnquiryRecord } from '../lib/db';
import type { UserProfile } from '../types/domain';

interface ContactPageProps {
  user: UserProfile | null;
}

export function ContactPage({ user }: ContactPageProps) {
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState('General Advisory');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (!fullName.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setStatus({ type: 'err', text: 'Please fill in all required fields.' });
      return;
    }
    setBusy(true);
    try {
      const id = await createEnquiryRecord({
        userId: user?.uid || 'guest',
        fullName,
        email,
        phone,
        division,
        subject,
        message,
      });
      setSubject('');
      setMessage('');
      setStatus({
        type: 'ok',
        text: `Thank you. Your enquiry has been saved securely (Ref: ${id}). Our advisory team will follow up shortly.`,
      });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send enquiry.',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#070707] min-h-screen">
      <section className="py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.22em] text-[#DFBE73] uppercase mb-3">Contact & Advisory Desk</p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] mb-4">Speak With Teslim Cosanostra Consult</h1>
          <p className="text-base text-[#BEB8AA] max-w-2xl leading-relaxed">
            Direct enquiries for business consulting, Brit Properties inspections, Highbridge Group allocations, Heirs Insurance advisory, Visibyl Technologies builds, or financing options.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#C8A24D]">
              <MapPin className="w-4 h-4" />
              <span>Coverage Regions</span>
            </div>
            <p className="font-display text-2xl text-[#F6F4EE]">Lagos · Abuja · Ibadan · Sagamu · Ogbaku · Rivers</p>
            <p className="text-xs text-[#BEB8AA] leading-relaxed">
              Virtual executive briefings available for diaspora investors and international enterprises.
            </p>
          </div>
          <div className="space-y-2 border-t border-white/10 pt-6">
            <div className="flex items-center gap-2 text-xs text-[#C8A24D]">
              <Clock className="w-4 h-4" />
              <span>Consultation Hours</span>
            </div>
            <p className="text-sm text-[#F6F4EE]">Monday – Friday · 09:00 – 17:30 WAT</p>
            <p className="text-xs text-[#BEB8AA]">Saturday estate inspections by confirmed booking.</p>
          </div>
          <div className="space-y-2 border-t border-white/10 pt-6">
            <div className="flex items-center gap-2 text-xs text-[#C8A24D]">
              <Mail className="w-4 h-4" />
              <span>Digital Records & Privacy</span>
            </div>
            <p className="text-xs text-[#BEB8AA] leading-relaxed">
              Enquiries submitted here are stored privately in Firestore with strict access restricted to authorized advisors and the submitting client account.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-[#0E0E0E] border border-[#C8A24D]/30 p-7 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Business Division</label>
              <select
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              >
                <option value="General Advisory">General Advisory</option>
                <option value="Business Consulting">Business Consulting</option>
                <option value="Brit Properties">Brit Properties</option>
                <option value="Highbridge Group">Highbridge Group</option>
                <option value="Heirs Insurance">Heirs Insurance</option>
                <option value="Visibyl Technologies">Visibyl Technologies</option>
                <option value="BNPL / Pay Small Small">BNPL / Pay Small Small</option>
                <option value="Cosanostrainks Tattoo Parlor">Cosanostrainks Tattoo Parlor</option>
                <option value="Cosanostrafitness">Cosanostrafitness</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#BEB8AA] mb-1">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="How can our team assist?"
              className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#BEB8AA] mb-1">Message</label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details of your enquiry, preferred estate, investment interest, or automation project..."
              className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
            />
          </div>

          {status && (
            <div
              className={`p-3.5 border text-xs flex items-start gap-2 ${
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
            className="gold-button px-8 py-3 text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Sending...' : 'Send Enquiry'}
          </button>
        </form>
      </section>
    </div>
  );
}
