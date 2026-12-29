import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { BNPL_PROVIDERS } from '../data/catalog';
import { formatNaira } from '../lib/format';
import { createBnplApplication, createInstallmentPlanWithLedger } from '../lib/db';
import type { FinancingPrefill, InstallmentFrequency, UserProfile } from '../types/domain';
import type { PaymentModalRequest } from '../components/PaymentModal';

interface FinancingPageProps {
  user: UserProfile | null;
  prefill?: FinancingPrefill | null;
  onRequireAuth: () => void;
  onOpenPayment: (req: PaymentModalRequest) => void;
  onGoPortal: () => void;
}

export function FinancingPage({
  user,
  prefill,
  onRequireAuth,
  onOpenPayment,
  onGoPortal,
}: FinancingPageProps) {
  const [tab, setTab] = useState<'bnpl' | 'pss'>(prefill?.mode === 'bnpl' ? 'bnpl' : 'pss');

  // BNPL state (completely separate from Pay Small Small)
  const [bnplCategory, setBnplCategory] = useState(prefill?.itemCategory || 'Real Estate');
  const [bnplTitle, setBnplTitle] = useState(prefill?.itemTitle || '');
  const [bnplAmount, setBnplAmount] = useState(prefill?.amount || 500_000);
  const [bnplTenor, setBnplTenor] = useState(6);
  const [monthlyIncome, setMonthlyIncome] = useState(400_000);
  const [employmentStatus, setEmploymentStatus] = useState('Employed (Salaried)');
  const [providerName, setProviderName] = useState<string>(BNPL_PROVIDERS[0]);
  const [bnplBusy, setBnplBusy] = useState(false);
  const [bnplFeedback, setBnplFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Pay Small Small state (configurable deposit + daily/weekly/monthly schedule)
  const [pssCategory, setPssCategory] = useState(prefill?.itemCategory || 'Real Estate');
  const [pssTitle, setPssTitle] = useState(prefill?.itemTitle || 'Adun Estate (Moniya Ibadan 400sqm)');
  const [totalAmount, setTotalAmount] = useState(prefill?.amount || 2_000_000);
  const [depositAmount, setDepositAmount] = useState(Math.round((prefill?.amount || 2_000_000) * 0.2));
  const [frequency, setFrequency] = useState<InstallmentFrequency>('monthly');
  const [installmentCount, setInstallmentCount] = useState(12);
  const [pssBusy, setPssBusy] = useState(false);
  const [pssFeedback, setPssFeedback] = useState<{ type: 'ok' | 'err'; text: string; planId?: string } | null>(null);

  useEffect(() => {
    if (!prefill) return;
    setTab(prefill.mode === 'bnpl' ? 'bnpl' : 'pss');
    setBnplCategory(prefill.itemCategory);
    setBnplTitle(prefill.itemTitle);
    setBnplAmount(prefill.amount);
    setPssCategory(prefill.itemCategory);
    setPssTitle(prefill.itemTitle);
    setTotalAmount(prefill.amount);
    setDepositAmount(Math.round(prefill.amount * 0.2));
  }, [prefill]);

  const safeDeposit = Math.max(0, Math.min(totalAmount, depositAmount));
  const remainder = Math.max(0, totalAmount - safeDeposit);
  const safeCount = Math.max(1, Math.min(36, installmentCount));
  const perInstallment = Math.ceil(remainder / safeCount);
  const stepDays = frequency === 'daily' ? 1 : frequency === 'weekly' ? 7 : 30;
  const previewRows = Array.from({ length: Math.min(6, safeCount) }, (_, idx) => {
    const due = new Date(Date.now() + stepDays * (idx + 1) * 86_400_000).toISOString().slice(0, 10);
    return { seq: idx + 1, due, amount: perInstallment };
  });

  async function submitBnpl(e: React.FormEvent) {
    e.preventDefault();
    setBnplFeedback(null);
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!bnplTitle.trim()) {
      setBnplFeedback({ type: 'err', text: 'Specify the property, package, or service being financed.' });
      return;
    }
    setBnplBusy(true);
    try {
      const id = await createBnplApplication({
        userId: user.uid,
        itemCategory: bnplCategory,
        itemTitle: bnplTitle,
        requestedAmount: bnplAmount,
        tenorMonths: bnplTenor,
        monthlyIncome,
        employmentStatus,
        providerName,
      });
      setBnplFeedback({
        type: 'ok',
        text: `BNPL application saved (Ref: ${id}) with status Pending Provider Review. Disbursement proceeds only after independent provider approval.`,
      });
    } catch (err) {
      setBnplFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save BNPL application.',
      });
    } finally {
      setBnplBusy(false);
    }
  }

  async function submitPss(e: React.FormEvent) {
    e.preventDefault();
    setPssFeedback(null);
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!pssTitle.trim()) {
      setPssFeedback({ type: 'err', text: 'Enter a title for this installment plan.' });
      return;
    }
    setPssBusy(true);
    try {
      const planId = await createInstallmentPlanWithLedger({
        userId: user.uid,
        itemCategory: pssCategory,
        itemTitle: pssTitle,
        totalAmount,
        depositAmount: safeDeposit,
        frequency,
        installmentCount: safeCount,
      });
      setPssFeedback({
        type: 'ok',
        text: `Pay Small Small plan created (Ref: ${planId}) with ${safeCount} ${frequency} ledger entries. Complete your deposit via Paystack or Flutterwave to begin verification.`,
        planId,
      });
    } catch (err) {
      setPssFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to create installment plan.',
      });
    } finally {
      setPssBusy(false);
    }
  }

  return (
    <div className="bg-[#070707] min-h-screen">
      <section className="py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.22em] text-[#DFBE73] uppercase mb-3">
            Flexible Purchasing Options
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] mb-4 max-w-3xl">
            BNPL & Pay Small Small
          </h1>
          <p className="text-base text-[#BEB8AA] max-w-2xl leading-relaxed mb-8">
            Two distinct purchasing pathways designed around your cashflow. Buy Now Pay Later requires independent credit provider approval. Pay Small Small lets you configure deposits and daily, weekly, or monthly installments tracked in your live ledger.
          </p>

          <div className="inline-flex p-1 bg-[#141414] border border-white/10">
            <button
              onClick={() => setTab('pss')}
              className={`px-6 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'pss' ? 'bg-[#C8A24D] text-[#090909]' : 'text-[#BEB8AA] hover:text-[#F6F4EE]'
              }`}
            >
              Pay Small Small (Installment Ledger)
            </button>
            <button
              onClick={() => setTab('bnpl')}
              className={`px-6 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'bnpl' ? 'bg-[#C8A24D] text-[#090909]' : 'text-[#BEB8AA] hover:text-[#F6F4EE]'
              }`}
            >
              Buy Now Pay Later (Provider Approval)
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        {tab === 'pss' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={submitPss} className="lg:col-span-6 bg-[#0E0E0E] border border-[#C8A24D]/30 p-7 space-y-4">
              <h2 className="font-display text-3xl text-[#F6F4EE] mb-1">Configure Pay Small Small Plan</h2>
              <p className="text-xs text-[#BEB8AA] mb-4">
                Set your target item, initial deposit, payment frequency, and number of installments. Every payment is recorded in your Firestore ledger with receipts.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Category</label>
                  <select
                    value={pssCategory}
                    onChange={(e) => setPssCategory(e.target.value as typeof pssCategory)}
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  >
                    <option value="Real Estate">Real Estate</option>
                    <option value="Investment">Highbridge Allocation</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Technology">Visibyl Technology</option>
                    <option value="Advisory">Advisory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as InstallmentFrequency)}
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Item / Estate / Package Name</label>
                <input
                  type="text"
                  required
                  value={pssTitle}
                  onChange={(e) => setPssTitle(e.target.value)}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Total Price (₦)</label>
                  <input
                    type="number"
                    min={5000}
                    step={5000}
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(Math.max(5000, Number(e.target.value) || 0))}
                    className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm font-mono text-[#F6F4EE] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Initial Deposit (₦)</label>
                  <input
                    type="number"
                    min={0}
                    max={totalAmount}
                    step={5000}
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm font-mono text-[#F6F4EE] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Installments (1–36)</label>
                  <input
                    type="number"
                    min={1}
                    max={36}
                    value={installmentCount}
                    onChange={(e) => setInstallmentCount(Math.max(1, Math.min(36, Number(e.target.value) || 1)))}
                    className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm font-mono text-[#F6F4EE] tabular-nums"
                  />
                </div>
              </div>

              {pssFeedback && (
                <div
                  className={`p-3.5 border text-xs flex items-start gap-2 ${
                    pssFeedback.type === 'ok'
                      ? 'bg-[#141A12] border-[#C8A24D]/40 text-[#E8CE8B]'
                      : 'bg-red-950/50 border-red-500/30 text-red-200'
                  }`}
                >
                  {pssFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#DFBE73]" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                  )}
                  <div className="space-y-2">
                    <p>{pssFeedback.text}</p>
                    {pssFeedback.planId && (
                      <div className="flex flex-wrap gap-3">
                        {safeDeposit > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenPayment({
                                amount: safeDeposit,
                                purpose: `Initial Deposit: ${pssTitle}`,
                                relatedId: pssFeedback.planId,
                              })
                            }
                            className="underline text-[#DFBE73] font-semibold cursor-pointer"
                          >
                            Pay Deposit ({formatNaira(safeDeposit)})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={onGoPortal}
                          className="underline text-[#F6F4EE] cursor-pointer"
                        >
                          Open Ledger in Client Portal
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={pssBusy}
                className="w-full gold-button py-3 text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60"
              >
                {pssBusy ? 'Generating Ledger...' : user ? 'Create Pay Small Small Plan' : 'Sign In & Create Plan'}
              </button>
            </form>

            <div className="lg:col-span-6 bg-[#0E0E0E] border border-white/10 p-7">
              <h3 className="font-display text-2xl text-[#F6F4EE] mb-4">Payment Schedule Preview</h3>
              <div className="grid grid-cols-3 gap-4 border-b border-white/10 pb-5 mb-5">
                <div>
                  <div className="text-[11px] text-[#BEB8AA]">Deposit</div>
                  <div className="font-mono text-base text-[#F6F4EE] tabular-nums">{formatNaira(safeDeposit)}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#BEB8AA]">Balance</div>
                  <div className="font-mono text-base text-[#DFBE73] tabular-nums">{formatNaira(remainder)}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#BEB8AA]">Per {frequency.slice(0, -2) || 'period'}</div>
                  <div className="font-mono text-base text-[#DFBE73] tabular-nums">{formatNaira(perInstallment)}</div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#BEB8AA]">
                      <th className="py-2 pr-4 font-medium">#</th>
                      <th className="py-2 pr-4 font-medium">Due Date</th>
                      <th className="py-2 pr-4 font-medium">Amount</th>
                      <th className="py-2 font-medium">Initial Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono tabular-nums">
                    {previewRows.map((r) => (
                      <tr key={r.seq}>
                        <td className="py-2.5 pr-4 text-[#BEB8AA]">{String(r.seq).padStart(2, '0')}</td>
                        <td className="py-2.5 pr-4 text-[#F6F4EE]">{r.due}</td>
                        <td className="py-2.5 pr-4 text-[#DFBE73]">{formatNaira(r.amount)}</td>
                        <td className="py-2.5 font-sans text-[#BEB8AA]">Scheduled</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {safeCount > 6 && (
                <p className="text-[11px] text-[#BEB8AA] mt-3">
                  Showing first 6 of {safeCount} scheduled installments. Full ledger and receipts live in your Client Portal.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={submitBnpl} className="lg:col-span-7 bg-[#0E0E0E] border border-[#C8A24D]/30 p-7 space-y-4">
              <h2 className="font-display text-3xl text-[#F6F4EE] mb-1">BNPL Financing Application</h2>
              <p className="text-xs text-[#BEB8AA] mb-4 leading-relaxed">
                Buy Now Pay Later is an independent credit-reviewed facility. Submitting this form creates a formal application queued as <span className="text-[#DFBE73]">Pending Provider Review</span>. No application is auto-approved.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Purchase Category</label>
                  <select
                    value={bnplCategory}
                    onChange={(e) => setBnplCategory(e.target.value as typeof bnplCategory)}
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  >
                    <option value="Real Estate">Real Estate</option>
                    <option value="Technology">Visibyl Technology</option>
                    <option value="Advisory">Executive Advisory</option>
                    <option value="Insurance">Insurance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Credit Provider Route</label>
                  <select
                    value={providerName}
                    onChange={(e) => setProviderName(e.target.value)}
                    className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                  >
                    {BNPL_PROVIDERS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Item / Estate / Package Description</label>
                <input
                  type="text"
                  required
                  value={bnplTitle}
                  onChange={(e) => setBnplTitle(e.target.value)}
                  placeholder="e.g. Visibyl Full Business Automation Suite"
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Requested Amount (₦)</label>
                  <input
                    type="number"
                    min={10000}
                    step={10000}
                    value={bnplAmount}
                    onChange={(e) => setBnplAmount(Math.max(10000, Number(e.target.value) || 0))}
                    className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm font-mono text-[#F6F4EE] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Tenor (Months)</label>
                  <input
                    type="number"
                    min={1}
                    max={36}
                    value={bnplTenor}
                    onChange={(e) => setBnplTenor(Math.max(1, Math.min(36, Number(e.target.value) || 1)))}
                    className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm font-mono text-[#F6F4EE] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#BEB8AA] mb-1">Monthly Income (₦)</label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-sm font-mono text-[#F6F4EE] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#BEB8AA] mb-1">Employment / Business Profile</label>
                <select
                  value={employmentStatus}
                  onChange={(e) => setEmploymentStatus(e.target.value)}
                  className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
                >
                  <option value="Employed (Salaried)">Employed (Salaried)</option>
                  <option value="Business Owner / Director">Business Owner / Director</option>
                  <option value="Self-Employed Professional">Self-Employed Professional</option>
                  <option value="Diaspora Income Earner">Diaspora Income Earner</option>
                </select>
              </div>

              {bnplFeedback && (
                <div
                  className={`p-3.5 border text-xs flex items-start gap-2 ${
                    bnplFeedback.type === 'ok'
                      ? 'bg-[#141A12] border-[#C8A24D]/40 text-[#E8CE8B]'
                      : 'bg-red-950/50 border-red-500/30 text-red-200'
                  }`}
                >
                  {bnplFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#DFBE73]" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                  )}
                  <span>{bnplFeedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={bnplBusy}
                className="w-full gold-button py-3 text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60"
              >
                {bnplBusy ? 'Submitting...' : user ? 'Submit BNPL Application for Review' : 'Sign In & Apply'}
              </button>
            </form>

            <div className="lg:col-span-5 bg-[#0E0E0E] border border-white/10 p-7 space-y-5">
              <h3 className="font-display text-2xl text-[#F6F4EE]">Provider Approval Workflow</h3>
              <ol className="space-y-4 text-xs text-[#BEB8AA] leading-relaxed">
                <li>
                  <span className="text-[#DFBE73] font-semibold block mb-0.5">01. Application Submitted</span>
                  Your request is logged securely with status Pending Provider Review.
                </li>
                <li>
                  <span className="text-[#DFBE73] font-semibold block mb-0.5">02. Income & Identity Verification</span>
                  Credit partners assess repayment capacity, tenure, and supporting documentation.
                </li>
                <li>
                  <span className="text-[#DFBE73] font-semibold block mb-0.5">03. Decision & Terms</span>
                  Authorized administrators record the credit partner’s approval or decline decision with notes inside your portal.
                </li>
              </ol>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
