import { DivisionListings } from '../components/DivisionListings';
import { useState } from 'react';
import { CheckCircle2, AlertCircle, Cpu } from 'lucide-react';
import { MEDIA, VISIBYL_PACKAGES, VISIBYL_SECTORS } from '../data/catalog';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { formatNaira } from '../lib/format';
import { createTechOrder } from '../lib/db';
import type { FinancingPrefill, PaymentOption, UserProfile } from '../types/domain';
import type { PaymentModalRequest } from '../components/PaymentModal';

interface TechPageProps {
  user: UserProfile | null;
  onRequireAuth: () => void;
  onOpenPayment: (req: PaymentModalRequest) => void;
  onStartFinancing: (prefill: FinancingPrefill) => void;
}

export function TechPage({ user, onRequireAuth, onOpenPayment, onStartFinancing }: TechPageProps) {
  const [selectedSector, setSelectedSector] = useState(VISIBYL_SECTORS[0]);
  const [orderType, setOrderType] = useState<'package' | 'quotation'>('package');
  const [packageId, setPackageId] = useState(VISIBYL_PACKAGES[0].id);
  const [businessName, setBusinessName] = useState('');
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('outright');
  const [requirements, setRequirements] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const pkg = VISIBYL_PACKAGES.find((p) => p.id === packageId) || VISIBYL_PACKAGES[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!businessName.trim()) {
      setFeedback({ type: 'err', text: 'Please enter your business or organization name.' });
      return;
    }
    setBusy(true);
    try {
      const id = await createTechOrder({
        userId: user.uid,
        orderType,
        packageName: orderType === 'package' ? pkg.name : 'Custom Sector Automation Quotation',
        sector: selectedSector,
        businessName,
        amount: orderType === 'package' ? pkg.price : 0,
        paymentOption,
        requirements,
      });
      setRequirements('');
      setFeedback({
        type: 'ok',
        text: `${orderType === 'package' ? 'Package order' : 'Quotation request'} saved (Ref: ${id}). Track delivery milestones in your Client Portal.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save order.',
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
            src={MEDIA.visibylStudio}
            alt="Visibyl Technologies web and automation studio"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070707]/80 via-[#070707]/90 to-[#070707]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.22em] text-[#DFBE73] uppercase mb-3">
            Visibyl Technologies
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] mb-4 max-w-3xl">
            Websites & Business Automation Across 22 Sectors
          </h1>
          <p className="text-base text-[#BEB8AA] max-w-2xl leading-relaxed">
            Turnkey digital platforms priced clearly at ₦300,000 and ₦500,000—plus tailored enterprise automation quotes engineered around your industry workflow.
          </p>
        </div>
      </section>

      <DivisionListings division="tech" />

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        {/* Packages */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mb-16">
          {VISIBYL_PACKAGES.map((item) => {
            const active = packageId === item.id && orderType === 'package';
            return (
              <div
                key={item.id}
                className={`p-8 bg-[#0E0E0E] border flex flex-col justify-between ${
                  active ? 'border-[#C8A24D]' : 'border-white/10'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <Cpu className="w-5 h-5 text-[#C8A24D]" />
                    <span className="text-xs text-[#BEB8AA]">{item.timeline}</span>
                  </div>
                  <h2 className="font-display text-3xl text-[#F6F4EE] mb-2">{item.name}</h2>
                  <div className="font-mono text-2xl text-[#DFBE73] tabular-nums mb-4">
                    {formatNaira(item.price)}
                  </div>
                  <p className="text-sm text-[#BEB8AA] leading-relaxed mb-5">{item.summary}</p>
                  <ul className="text-sm text-[#E5E0D5] space-y-2 mb-7">
                    {item.deliverables.map((d) => (
                      <li key={d}>· {d}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      setOrderType('package');
                      setPackageId(item.id);
                      document.getElementById('tech-order-form')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="gold-button py-2.5 text-xs font-semibold rounded-sm cursor-pointer"
                  >
                    Order Package
                  </button>
                  <button
                    onClick={() =>
                      onStartFinancing({
                        itemCategory: 'Technology',
                        itemTitle: `Visibyl: ${item.name}`,
                        amount: item.price,
                        mode: 'pay_small_small',
                      })
                    }
                    className="py-2.5 text-xs border border-white/15 text-[#F6F4EE] hover:border-[#C8A24D]/50 cursor-pointer"
                  >
                    Pay Small Small / BNPL
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 22 Sectors + Order / Quotation Desk */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl text-[#F6F4EE] mb-2">
              22 Business Sectors We Automate
            </h2>
            <p className="text-xs text-[#BEB8AA] mb-6">
              Select your industry to attach sector-specific workflows to your package order or quotation request.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {VISIBYL_SECTORS.map((sector, idx) => {
                const selected = selectedSector === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    onClick={() => setSelectedSector(sector)}
                    className={`text-left px-4 py-3 border text-sm transition-colors flex items-center justify-between cursor-pointer ${
                      selected
                        ? 'border-[#C8A24D] bg-[#C8A24D]/12 text-[#DFBE73]'
                        : 'border-white/10 bg-[#0E0E0E] text-[#D1CBC0] hover:border-white/30'
                    }`}
                  >
                    <span>{sector}</span>
                    <span className="font-mono text-[11px] opacity-60">{String(idx + 1).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div id="tech-order-form" className="sticky top-24 bg-[#0E0E0E] border border-[#C8A24D]/30 p-7">
              <div className="flex gap-1 p-1 bg-[#171717] mb-5">
                <button
                  type="button"
                  onClick={() => setOrderType('package')}
                  className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                    orderType === 'package' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA]'
                  }`}
                >
                  Order Package
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('quotation')}
                  className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                    orderType === 'quotation' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA]'
                  }`}
                >
                  Request Quotation
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Industry Sector</label>
                  <select
                    value={selectedSector}
                    onChange={(e) => setSelectedSector(e.target.value)}
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  >
                    {VISIBYL_SECTORS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {orderType === 'package' && (
                  <div>
                    <label className="block text-xs text-[#BEB8AA] mb-1">Package</label>
                    <select
                      value={packageId}
                      onChange={(e) => setPackageId(e.target.value)}
                      className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                    >
                      {VISIBYL_PACKAGES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({formatNaira(p.price)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Business Name</label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Crestview Logistics Ltd"
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Preferred Payment Option</label>
                  <select
                    value={paymentOption}
                    onChange={(e) => setPaymentOption(e.target.value as PaymentOption)}
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  >
                    <option value="outright">Outright (Paystack / Flutterwave)</option>
                    <option value="pay_small_small">Pay Small Small</option>
                    <option value="bnpl">Buy Now Pay Later (Credit Review)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Key Features / Requirements</label>
                  <textarea
                    rows={3}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Booking flow, student portal, inventory sync, invoicing, CRM..."
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  />
                </div>

                {feedback && (
                  <div
                    className={`p-3 border text-xs flex items-start gap-2 ${
                      feedback.type === 'ok'
                        ? 'bg-[#141A12] border-[#C8A24D]/40 text-[#E8CE8B]'
                        : 'bg-red-950/50 border-red-500/30 text-red-200'
                    }`}
                  >
                    {feedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#DFBE73]" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full gold-button py-3 text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                >
                  {busy
                    ? 'Saving...'
                    : orderType === 'package'
                      ? `Place Order (${formatNaira(pkg.price)})`
                      : 'Submit Quotation Request'}
                </button>

                {orderType === 'package' && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPayment({
                        amount: pkg.price,
                        purpose: `Visibyl Technologies — ${pkg.name}`,
                        relatedId: pkg.id,
                      })
                    }
                    className="w-full py-2.5 text-xs border border-[#C8A24D]/40 text-[#DFBE73] hover:bg-[#C8A24D]/10 cursor-pointer"
                  >
                    Proceed Directly to Paystack / Flutterwave
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
