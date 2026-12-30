import { DivisionListings } from '../components/DivisionListings';
import { useState } from 'react';
import { AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';
import { BUY2FLIP_TIERS, HIGHBRIDGE_OFFERINGS, MEDIA, RISK_DISCLOSURE_TEXT } from '../data/catalog';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { formatNaira } from '../lib/format';
import { createInvestmentApplication } from '../lib/db';
import type { FinancingPrefill, UserProfile } from '../types/domain';
import type { PaymentModalRequest } from '../components/PaymentModal';

interface HighbridgePageProps {
  user: UserProfile | null;
  onRequireAuth: () => void;
  onOpenPayment: (req: PaymentModalRequest) => void;
  onStartFinancing: (prefill: FinancingPrefill) => void;
}

export function HighbridgePage({
  user,
  onRequireAuth,
  onOpenPayment,
  onStartFinancing,
}: HighbridgePageProps) {
  const [offeringId, setOfferingId] = useState('highbridge-buy2flip');
  const [locationTier, setLocationTier] = useState<'Ibadan' | 'Lagos / Other Locations'>('Ibadan');
  const [amount, setAmount] = useState(250_000);
  const [tenureMonths, setTenureMonths] = useState<6 | 12 | 18>(12);
  const [paymentOption, setPaymentOption] = useState<'outright' | 'pay_small_small'>('outright');
  const [disclosureAccepted, setDisclosureAccepted] = useState(false);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const minimumAllowed = offeringId === 'highbridge-buy2flip'
    ? locationTier === 'Ibadan'
      ? 250_000
      : 1_000_000
    : 1_000_000;

  const selectedTier = BUY2FLIP_TIERS.find((t) => t.tenureMonths === tenureMonths) || BUY2FLIP_TIERS[1];
  const grossIllustrativeProfit = Math.round((amount * selectedTier.advertisedRate) / 100);
  const commissionFee = Math.round((amount * 5) / 100);
  const netIllustrativeTotal = Math.max(0, amount + grossIllustrativeProfit - commissionFee);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!user) {
      onRequireAuth();
      return;
    }
    if (amount < minimumAllowed) {
      setFeedback({
        type: 'err',
        text: `Minimum application amount for ${locationTier} is ${formatNaira(minimumAllowed)}.`,
      });
      return;
    }
    if (!disclosureAccepted) {
      setFeedback({
        type: 'err',
        text: 'Please read and confirm the risk disclosure acknowledging that returns are not guaranteed.',
      });
      return;
    }
    const offering = HIGHBRIDGE_OFFERINGS.find((o) => o.id === offeringId) || HIGHBRIDGE_OFFERINGS[1];
    setBusy(true);
    try {
      const id = await createInvestmentApplication({
        userId: user.uid,
        offeringId: offering.id,
        offeringName: offering.name,
        locationTier,
        amount,
        tenureMonths,
        advertisedRatePercent: offeringId === 'highbridge-buy2flip' ? selectedTier.advertisedRate : 0,
        commissionPercent: offeringId === 'highbridge-buy2flip' ? 5 : 0,
        paymentOption,
        notes,
      });
      setFeedback({
        type: 'ok',
        text: `Application recorded (Ref: ${id}). Track status and documentation inside your Client Portal.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save investment application.',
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
            src={MEDIA.highbridgeTwinGate}
            alt="Twin Gate Centre and Iseyin Hills"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070707]/75 via-[#070707]/90 to-[#070707]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.22em] text-[#DFBE73] uppercase mb-3">
            Highbridge Group
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] mb-4 max-w-3xl">
            Commercial Developments, Buy2Flip & Mixed-Use Destinations
          </h1>
          <p className="text-base text-[#BEB8AA] max-w-2xl leading-relaxed">
            Explore Twin Gate Centre commercial suites, the Buy2Flip co-investment structure, and Iseyin Hills & Resorts mixed-use development. All return figures are advertised projections only and are not guaranteed.
          </p>
        </div>
      </section>

      <DivisionListings division="highbridge" />

        <section className="mb-16 border border-[#C8A24D]/35 bg-[#10100E] overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="min-h-[260px]"><ImageWithFallback src={MEDIA.highbridgeTwinGate} alt="Iseyin Hills & Resorts mixed-use destination" className="w-full h-full object-cover"/></div>
            <div className="p-7 sm:p-9"><p className="text-xs tracking-[.2em] uppercase text-[#DFBE73] mb-3">Featured Destination · Iseyin, Oyo State</p><h2 className="font-display text-3xl sm:text-4xl text-[#F6F4EE] mb-4">Iseyin Hills & Resorts</h2><p className="text-sm text-[#BEB8AA] leading-relaxed mb-6">Iseyin Hills & Resorts is more than just land. It is being planned as a mixed-use destination where people can live, work, relax, invest and do business.</p>
              <div className="grid sm:grid-cols-2 gap-5 text-sm text-[#D1CBC0]">
                <div><h3 className="text-[#DFBE73] font-semibold mb-2">Residential</h3><p>Residential plots · 2-bedroom bungalows · 3-bedroom bungalows · Future serviced residences</p></div>
                <div><h3 className="text-[#DFBE73] font-semibold mb-2">Commercial</h3><p>Aso-Oke Market · Shops · Retail spaces · Artisan areas</p></div>
                <div><h3 className="text-[#DFBE73] font-semibold mb-2">Hospitality</h3><p>Hotel · Hotel suites · Executive chalets · Future luxury villas · Short-let accommodation</p></div>
                <div><h3 className="text-[#DFBE73] font-semibold mb-2">Business</h3><p>Conference Centre · Meeting facilities · Event spaces · Exhibition spaces</p></div>
                <div className="sm:col-span-2"><h3 className="text-[#DFBE73] font-semibold mb-2">Lifestyle</h3><p>Sports Centre · Isimi Park & Gardens · Amusement Park · Àtòkè Cultural Restaurant</p></div>
              </div><p className="text-xs text-[#E8CE8B] mt-6">The idea is to create one destination with different activities that support each other.</p>
            </div>
          </div>
        </section>
      {/* Offerings showcase */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 mb-16">
          {HIGHBRIDGE_OFFERINGS.map((item) => (
            <div key={item.id} className="bg-[#0E0E0E] border border-white/10 flex flex-col">
              <div className="aspect-[16/10] overflow-hidden">
                <ImageWithFallback src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#C8A24D] mb-1">
                    {item.category} · {item.status}
                  </p>
                  <h2 className="font-display text-2xl text-[#F6F4EE] mb-1">{item.name}</h2>
                  <p className="text-xs text-[#BEB8AA] mb-3">{item.locationNote}</p>
                  <p className="text-xs text-[#D1CBC0] leading-relaxed mb-3">{item.summary}</p>
                  <p className="text-xs text-[#E8CE8B] leading-relaxed">{item.advertisedReturnNote}</p>
                </div>
                <button
                  onClick={() => {
                    setOfferingId(item.id);
                    if (amount < item.minimumAmount) setAmount(item.minimumAmount);
                    document.getElementById('investment-desk')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-5 py-2.5 text-xs font-semibold border border-[#C8A24D]/45 text-[#DFBE73] hover:bg-[#C8A24D]/10 cursor-pointer"
                >
                  Apply / Model Allocation
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Buy2Flip Calculator & Application Desk */}
        <div id="investment-desk" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-[#0E0E0E] border border-[#C8A24D]/30 p-7">
            <h2 className="font-display text-3xl text-[#F6F4EE] mb-2">
              Illustrative Buy2Flip Calculator
            </h2>
            <p className="text-xs text-[#BEB8AA] mb-6 leading-relaxed">
              Adjust location tier, capital, and tenure to preview advertised projections net of 5% commission. Returns are strictly illustrative and NOT guaranteed.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Location Tier</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Ibadan', 'Lagos / Other Locations'] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        setLocationTier(tier);
                        const min = tier === 'Ibadan' ? 250_000 : 1_000_000;
                        if (amount < min) setAmount(min);
                      }}
                      className={`py-2.5 px-3 text-xs border cursor-pointer ${
                        locationTier === tier
                          ? 'border-[#C8A24D] bg-[#C8A24D]/15 text-[#DFBE73]'
                          : 'border-white/10 text-[#BEB8AA]'
                      }`}
                    >
                      {tier} ({tier === 'Ibadan' ? 'Min ₦250K' : 'Min ₦1M'})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">
                  Capital Amount (NGN) — Min {formatNaira(minimumAllowed)}
                </label>
                <input
                  type="number"
                  min={250000}
                  step={50000}
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[#F6F4EE] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Advertised Tenure Tier</label>
                <div className="grid grid-cols-3 gap-2">
                  {BUY2FLIP_TIERS.map((tier) => (
                    <button
                      key={tier.tenureMonths}
                      type="button"
                      onClick={() => setTenureMonths(tier.tenureMonths)}
                      className={`py-2.5 px-2 text-xs border cursor-pointer ${
                        tenureMonths === tier.tenureMonths
                          ? 'border-[#C8A24D] bg-[#C8A24D]/15 text-[#DFBE73]'
                          : 'border-white/10 text-[#BEB8AA]'
                      }`}
                    >
                      {tier.tenureMonths} mo · {tier.advertisedRate}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-5 mt-5 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#BEB8AA]">Principal Capital</span>
                  <span className="font-mono text-[#F6F4EE] tabular-nums">{formatNaira(amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#BEB8AA]">Advertised Gross Projection ({selectedTier.advertisedRate}%)</span>
                  <span className="font-mono text-[#DFBE73] tabular-nums">{formatNaira(grossIllustrativeProfit)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#BEB8AA]">Commission (5%)</span>
                  <span className="font-mono text-[#BEB8AA] tabular-nums">− {formatNaira(commissionFee)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3">
                  <span className="text-[#F6F4EE] font-medium">Illustrative Net Total (Non-Guaranteed)</span>
                  <span className="font-mono text-xl text-[#DFBE73] tabular-nums">{formatNaira(netIllustrativeTotal)}</span>
                </div>
              </div>

              <div className="p-3.5 bg-[#19150B] border border-[#C8A24D]/35 text-[11px] text-[#E8CE8B] flex items-start gap-2 leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DFBE73]" />
                <span>
                  Important Disclosure: Projected figures are advertised illustrations only, subject to market, construction, and liquidity risk. Returns are never guaranteed.
                </span>
              </div>
            </div>
          </div>

          {/* Application Form */}
          <div className="lg:col-span-6 bg-[#0E0E0E] border border-white/10 p-7">
            <h2 className="font-display text-3xl text-[#F6F4EE] mb-2">Submit Application</h2>
            <p className="text-xs text-[#BEB8AA] mb-5">
              Saved applications appear inside your Client Portal investor dashboard for status tracking.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Offering</label>
                <select
                  value={offeringId}
                  onChange={(e) => setOfferingId(e.target.value)}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                >
                  {HIGHBRIDGE_OFFERINGS.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Payment Pathway</label>
                <select
                  value={paymentOption}
                  onChange={(e) => setPaymentOption(e.target.value as 'outright' | 'pay_small_small')}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                >
                  <option value="outright">Outright (Paystack / Flutterwave)</option>
                  <option value="pay_small_small">Pay Small Small Schedule</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Notes or Questions</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Request prospectus, commercial floorplan, or site visit..."
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#D1CBC0] leading-relaxed cursor-pointer bg-[#141414] border border-white/10 p-3.5">
                <input
                  type="checkbox"
                  checked={disclosureAccepted}
                  onChange={(e) => setDisclosureAccepted(e.target.checked)}
                  className="mt-1 accent-[#C8A24D]"
                />
                <span>{RISK_DISCLOSURE_TEXT}</span>
              </label>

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
                className="w-full gold-button py-3 text-sm font-semibold rounded-sm disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Submitting...' : 'Submit Investment Application'}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenPayment({
                      amount: Math.max(minimumAllowed, amount),
                      purpose: `Highbridge Allocation (${locationTier})`,
                      relatedId: offeringId,
                    })
                  }
                  className="py-2 text-xs border border-[#C8A24D]/40 text-[#DFBE73] hover:bg-[#C8A24D]/10 cursor-pointer"
                >
                  Proceed to Gateway Payment
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartFinancing({
                      itemCategory: 'Investment',
                      itemTitle: `Highbridge ${locationTier} (${tenureMonths} mo)`,
                      amount: Math.max(minimumAllowed, amount),
                      mode: 'pay_small_small',
                    })
                  }
                  className="py-2 text-xs border border-white/15 text-[#F6F4EE] hover:border-white/35 cursor-pointer"
                >
                  Build Installment Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
