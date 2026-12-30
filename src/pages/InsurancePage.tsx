import { DivisionListings } from '../components/DivisionListings';
import { useState } from 'react';
import { Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { HEIRS_PLANS, MEDIA } from '../data/catalog';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { formatNaira } from '../lib/format';
import { createInsuranceApplication } from '../lib/db';
import type { UserProfile } from '../types/domain';
import type { PaymentModalRequest } from '../components/PaymentModal';

interface InsurancePageProps {
  user: UserProfile | null;
  onRequireAuth: () => void;
  onOpenPayment: (req: PaymentModalRequest) => void;
}

export function InsurancePage({ user, onRequireAuth, onOpenPayment }: InsurancePageProps) {
  const [selectedPlanId, setSelectedPlanId] = useState(HEIRS_PLANS[0].id);
  const [beneficiaryName, setBeneficiaryName] = useState(user?.displayName || '');
  const [assetOrVehicleRef, setAssetOrVehicleRef] = useState('');
  const [frequency, setFrequency] = useState<'monthly' | 'annual' | 'pay_small_small'>('monthly');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const selectedPlan = HEIRS_PLANS.find((p) => p.id === selectedPlanId) || HEIRS_PLANS[0];
  const estimatedPremium =
    selectedPlan.monthlyPrice > 0
      ? frequency === 'annual'
        ? selectedPlan.monthlyPrice * 12
        : selectedPlan.monthlyPrice
      : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!beneficiaryName.trim()) {
      setFeedback({ type: 'err', text: 'Please enter the insured or beneficiary full name.' });
      return;
    }
    setBusy(true);
    try {
      const id = await createInsuranceApplication({
        userId: user.uid,
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        beneficiaryName,
        assetOrVehicleRef,
        paymentFrequency: frequency,
        estimatedPremium,
        notes,
      });
      setNotes('');
      setFeedback({
        type: 'ok',
        text: `Policy application submitted (Ref: ${id}). Track underwriting status inside your Client Portal.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit insurance application.',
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
            src={MEDIA.heirsProtection}
            alt="Heirs Insurance family and asset protection"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070707]/80 via-[#070707]/90 to-[#070707]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.22em] text-[#DFBE73] uppercase mb-3">
            Heirs Insurance Advisory
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] mb-4 max-w-3xl">
            Structured Life, Medical & Motor Protection
          </h1>
          <p className="text-base text-[#BEB8AA] max-w-2xl leading-relaxed">
            Protect personal earnings, surgical emergencies, milestone goals, and vehicles through advised Heirs Insurance products. All cover figures reflect advertised terms subject to underwriting.
          </p>
        </div>
      </section>

      <DivisionListings division="insurance" />

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {HEIRS_PLANS.map((plan) => {
            const active = selectedPlanId === plan.id;
            return (
              <div
                key={plan.id}
                className={`p-6 bg-[#0E0E0E] border transition-colors flex flex-col justify-between ${
                  active ? 'border-[#C8A24D]' : 'border-white/10'
                }`}
              >
                <div>
                  <Shield className="w-5 h-5 text-[#C8A24D] mb-4" />
                  <p className="text-xs text-[#BEB8AA] mb-1">{plan.status}</p>
                  <h2 className="font-display text-2xl text-[#F6F4EE] mb-1.5">{plan.name}</h2>
                  <p className="font-mono text-sm text-[#DFBE73] mb-3">{plan.coverSummary}</p>
                  <p className="text-xs text-[#BEB8AA] leading-relaxed mb-4">{plan.description}</p>
                  <ul className="text-xs text-[#D5CFC2] space-y-1.5 mb-5">
                    {plan.benefits.map((b) => (
                      <li key={b}>· {b}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setSelectedPlanId(plan.id);
                      document.getElementById('insurance-form')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`py-2.5 text-xs font-semibold cursor-pointer ${
                      active ? 'gold-button rounded-sm' : 'border border-[#C8A24D]/40 text-[#DFBE73] hover:bg-[#C8A24D]/10'
                    }`}
                  >
                    {active ? 'Selected for Application' : 'Select Plan'}
                  </button>
                  {plan.monthlyPrice > 0 && (
                    <button
                      onClick={() =>
                        onOpenPayment({
                          amount: plan.monthlyPrice,
                          purpose: `${plan.name} Monthly Contribution`,
                          relatedId: plan.id,
                        })
                      }
                      className="py-2 text-xs border border-white/15 text-[#F6F4EE] hover:border-white/35 cursor-pointer"
                    >
                      Pay {formatNaira(plan.monthlyPrice)} Now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          <div id="insurance-form" className="sticky top-24 bg-[#0E0E0E] border border-[#C8A24D]/30 p-7">
            <h2 className="font-display text-3xl text-[#F6F4EE] mb-1">Apply for Cover</h2>
            <p className="text-xs text-[#BEB8AA] mb-5">
              Plan selected: <span className="text-[#DFBE73]">{selectedPlan.name}</span>
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Insurance Product</label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                >
                  {HEIRS_PLANS.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Insured / Beneficiary Full Name</label>
                <input
                  type="text"
                  required
                  value={beneficiaryName}
                  onChange={(e) => setBeneficiaryName(e.target.value)}
                  placeholder="Full legal name"
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">
                  {selectedPlanId === 'comprehensive-motor' ? 'Vehicle Make, Model & Value' : 'Optional Reference / Next of Kin'}
                </label>
                <input
                  type="text"
                  value={assetOrVehicleRef}
                  onChange={(e) => setAssetOrVehicleRef(e.target.value)}
                  placeholder={selectedPlanId === 'comprehensive-motor' ? 'e.g. Toyota Prado 2022 — ₦65M' : 'Spouse or family beneficiary'}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Contribution Frequency</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as 'monthly' | 'annual' | 'pay_small_small')}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                  <option value="pay_small_small">Pay Small Small</option>
                </select>
              </div>
              {estimatedPremium > 0 && (
                <div className="bg-[#141414] border border-white/10 p-3.5 flex justify-between items-center">
                  <span className="text-xs text-[#BEB8AA]">Advertised Contribution</span>
                  <span className="font-mono text-lg text-[#DFBE73] tabular-nums">{formatNaira(estimatedPremium)}</span>
                </div>
              )}
              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Medical or Policy Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share preferred start date, coverage questions, or fleet size..."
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
                {busy ? 'Submitting...' : user ? 'Submit Insurance Application' : 'Sign In & Apply'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
