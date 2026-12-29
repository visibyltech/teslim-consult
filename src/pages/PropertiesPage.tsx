import { useEffect, useState } from 'react';
import { X, CheckCircle2, AlertCircle, MapPin, Calendar } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { formatNaira } from '../lib/format';
import { createPropertyReservation } from '../lib/db';
import type { FinancingPrefill, PaymentOption, PropertyItem, UserProfile } from '../types/domain';
import type { PaymentModalRequest } from '../components/PaymentModal';

interface PropertiesPageProps {
  properties: PropertyItem[];
  initialSelectedId?: string | null;
  user: UserProfile | null;
  onRequireAuth: () => void;
  onOpenPayment: (req: PaymentModalRequest) => void;
  onStartFinancing: (prefill: FinancingPrefill) => void;
}

export function PropertiesPage({
  properties,
  initialSelectedId,
  user,
  onRequireAuth,
  onOpenPayment,
  onStartFinancing,
}: PropertiesPageProps) {
  const [stateFilter, setStateFilter] = useState('All');
  const [active, setActive] = useState<PropertyItem | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [requestType, setRequestType] = useState<'reservation' | 'inspection'>('reservation');
  const [plots, setPlots] = useState(1);
  const [preferredDate, setPreferredDate] = useState('');
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('outright');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (initialSelectedId) {
      const found = properties.find((p) => p.id === initialSelectedId);
      if (found) {
        setActive(found);
        setGalleryIndex(0);
      }
    }
  }, [initialSelectedId, properties]);

  const states = ['All', ...Array.from(new Set(properties.map((p) => p.state)))];
  const filtered = stateFilter === 'All' ? properties : properties.filter((p) => p.state === stateFilter);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    if (!user) {
      onRequireAuth();
      return;
    }
    setBusy(true);
    setFeedback(null);
    const total = active.price * plots;
    try {
      const id = await createPropertyReservation({
        userId: user.uid,
        propertyId: active.id,
        propertyName: active.name,
        requestType,
        plots,
        paymentOption,
        preferredDate,
        quotedAmount: total,
        notes,
      });
      setFeedback({
        type: 'ok',
        text: `${requestType === 'inspection' ? 'Inspection booking' : 'Plot reservation'} saved (Ref: ${id}). View and manage it anytime in your Client Portal.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save request.',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#070707] min-h-screen">
      <section className="py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.22em] text-[#DFBE73] uppercase mb-3">
            Brit Properties Real Estate
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] mb-4">
            Titled 400sqm Estates Across Nigeria
          </h1>
          <p className="text-base text-[#BEB8AA] max-w-2xl leading-relaxed mb-8">
            Explore curated residential plots in Sagamu, Ogbaku, Abuja, Rivers, Ode-Omi Lagos, and Moniya Ibadan. Book inspections, reserve plots, pay outright via Paystack/Flutterwave, or use BNPL and Pay Small Small.
          </p>

          <div className="flex flex-wrap gap-2">
            {states.map((st) => (
              <button
                key={st}
                onClick={() => setStateFilter(st)}
                className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  stateFilter === st
                    ? 'border-[#C8A24D] bg-[#C8A24D]/15 text-[#DFBE73]'
                    : 'border-white/10 bg-[#0F0F0F] text-[#BEB8AA] hover:text-[#F6F4EE]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((prop) => (
            <div
              key={prop.id}
              className="bg-[#0E0E0E] border border-white/10 hover:border-[#C8A24D]/45 transition-colors flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden relative">
                <ImageWithFallback
                  src={prop.imageUrl}
                  alt={prop.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#BEB8AA] mb-1.5">
                    {prop.state} · {prop.plotSize} · {prop.status}
                  </p>
                  <h2 className="font-display text-3xl text-[#F6F4EE] mb-1">{prop.name}</h2>
                  <p className="text-xs text-[#BEB8AA] flex items-center gap-1 mb-3">
                    <MapPin className="w-3 h-3 text-[#C8A24D]" />
                    <span>{prop.location}</span>
                  </p>
                  <div className="mb-3">
                    <div className="font-mono text-xl text-[#DFBE73] tabular-nums">
                      {formatNaira(prop.price)}
                    </div>
                    {prop.monthlyPlanLabel && (
                      <div className="text-xs text-[#E8CE8B] mt-0.5">{prop.monthlyPlanLabel}</div>
                    )}
                  </div>
                  <p className="text-xs text-[#BEB8AA] leading-relaxed mb-4">{prop.summary}</p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={() => {
                      setActive(prop);
                      setGalleryIndex(0);
                      setFeedback(null);
                      setPlots(1);
                    }}
                    className="flex-1 gold-button py-2.5 px-4 text-xs font-semibold rounded-sm cursor-pointer"
                  >
                    View & Reserve
                  </button>
                  <button
                    onClick={() => {
                      setActive(prop);
                      setGalleryIndex(0);
                      setRequestType('inspection');
                      setFeedback(null);
                    }}
                    className="py-2.5 px-4 text-xs border border-white/15 text-[#F6F4EE] hover:border-[#C8A24D]/50 cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Estate detail & booking modal */}
      {active && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl bg-[#0D0D0D] border border-[#C8A24D]/35 my-6 overflow-hidden relative">
            <button
              onClick={() => setActive(null)}
              aria-label="Close property detail"
              className="absolute top-4 right-4 z-10 bg-black/70 text-[#F6F4EE] p-2 hover:text-[#DFBE73] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 p-6 bg-[#090909]">
                <div className="aspect-[4/3] overflow-hidden mb-3 border border-white/10">
                  <ImageWithFallback
                    src={active.gallery[galleryIndex] || active.imageUrl}
                    alt={`${active.name} gallery image ${galleryIndex + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {active.gallery.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setGalleryIndex(i)}
                      className={`aspect-[4/3] overflow-hidden border cursor-pointer ${
                        galleryIndex === i ? 'border-[#C8A24D]' : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <ImageWithFallback src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#C8A24D] mb-1">
                  {active.location} · {active.plotSize} · {active.status}
                </p>
                <h2 className="font-display text-3xl text-[#F6F4EE] mb-2">{active.name}</h2>
                <p className="text-xs text-[#BEB8AA] leading-relaxed mb-3">{active.summary}</p>
                <p className="text-xs text-[#D1CBC0] mb-2">Documentation: {active.titleDoc}</p>
                <ul className="text-xs text-[#BEB8AA] space-y-1">
                  {active.highlights.map((h) => (
                    <li key={h}>· {h}</li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-7">
                <div className="flex gap-1 p-1 bg-[#171717] mb-5">
                  <button
                    type="button"
                    onClick={() => setRequestType('reservation')}
                    className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                      requestType === 'reservation' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA]'
                    }`}
                  >
                    Reserve Plot
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestType('inspection')}
                    className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                      requestType === 'inspection' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA]'
                    }`}
                  >
                    Book Inspection
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#BEB8AA] mb-1">Plots (400sqm each)</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={plots}
                        onChange={(e) => setPlots(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm text-[#F6F4EE] font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BEB8AA] mb-1">
                        {requestType === 'inspection' ? 'Preferred Date' : 'Target Start Date'}
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm text-[#F6F4EE]"
                        />
                        <Calendar className="w-3.5 h-3.5 text-[#C8A24D] pointer-events-none hidden" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BEB8AA] mb-1">Payment Option</label>
                    <select
                      value={paymentOption}
                      onChange={(e) => setPaymentOption(e.target.value as PaymentOption)}
                      className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm text-[#F6F4EE]"
                    >
                      <option value="outright">Outright (Paystack / Flutterwave)</option>
                      <option value="pay_small_small">Pay Small Small (Installment Ledger)</option>
                      <option value="bnpl">Buy Now Pay Later (Credit Review)</option>
                    </select>
                  </div>

                  <div className="bg-[#141414] border border-white/10 p-3.5 flex items-center justify-between">
                    <span className="text-xs text-[#BEB8AA]">Estimated Total</span>
                    <span className="font-mono text-lg text-[#DFBE73] tabular-nums">
                      {formatNaira(active.price * plots)}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BEB8AA] mb-1">Notes</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any questions or preferred inspection pickup point..."
                      className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm text-[#F6F4EE]"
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
                    {busy ? 'Saving...' : requestType === 'inspection' ? 'Confirm Inspection Request' : 'Submit Reservation'}
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPayment({
                        amount: active.monthlyPlan ? active.monthlyPlan : active.price * plots,
                        purpose: `${active.name} (${plots} plot${plots > 1 ? 's' : ''})`,
                        relatedId: active.id,
                      })
                    }
                    className="py-2 px-3 text-xs border border-[#C8A24D]/40 text-[#DFBE73] hover:bg-[#C8A24D]/10 cursor-pointer"
                  >
                    {active.monthlyPlan ? `Pay ₦${(active.monthlyPlan / 1000).toFixed(0)}K Deposit` : 'Pay Outright'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onStartFinancing({
                        itemCategory: 'Real Estate',
                        itemTitle: `${active.name} (${plots} × 400sqm)`,
                        amount: active.price * plots,
                        mode: paymentOption === 'bnpl' ? 'bnpl' : 'pay_small_small',
                      })
                    }
                    className="py-2 px-3 text-xs border border-white/15 text-[#F6F4EE] hover:border-white/35 cursor-pointer"
                  >
                    Configure Financing
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
