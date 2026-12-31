import { useCallback, useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { LogOut, RefreshCw, ShieldCheck, CheckCircle2, Receipt } from 'lucide-react';
import {
  cancelOwnReservation,
  loadCollectionForUser,
  loadPlanLedger,
  markNotificationRead,
} from '../lib/db';
import { logoutUser, auth } from '../lib/firebase';
import { verifyGatewayPayment } from '../lib/payments';
import { formatNaira, formatShortDate, formatStatusLabel } from '../lib/format';
import type { PaymentGateway, RouteView, UserProfile } from '../types/domain';
import type { PaymentModalRequest } from '../components/PaymentModal';

type PortalTab =
  | 'overview'
  | 'wallet-profile'
  | 'reservations'
  | 'investments'
  | 'insurance'
  | 'tech'
  | 'bnpl'
  | 'installments'
  | 'payments'
  | 'notifications';

interface PortalPageProps {
  user: UserProfile | null;
  isAdmin: boolean;
  onRequireAuth: () => void;
  onNavigate: (route: RouteView) => void;
  onOpenPayment: (req: PaymentModalRequest) => void;
  refreshTick: number;
}

type DocRow = Record<string, unknown> & { id: string };

export function PortalPage({
  user,
  isAdmin,
  onRequireAuth,
  onNavigate,
  onOpenPayment,
  refreshTick,
}: PortalPageProps) {
  const [tab, setTab] = useState<PortalTab>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [reservations, setReservations] = useState<DocRow[]>([]);
  const [investments, setInvestments] = useState<DocRow[]>([]);
  const [insuranceApps, setInsuranceApps] = useState<DocRow[]>([]);
  const [techOrders, setTechOrders] = useState<DocRow[]>([]);
  const [bnplApps, setBnplApps] = useState<DocRow[]>([]);
  const [plans, setPlans] = useState<DocRow[]>([]);
  const [payments, setPayments] = useState<DocRow[]>([]);
  const [notifications, setNotifications] = useState<DocRow[]>([]);

  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [ledgerRows, setLedgerRows] = useState<DocRow[]>([]);
  const [profile, setProfile] = useState({ displayName: user?.displayName || '', email: user?.email || '', phone: '', address: '', company: '' });
  const [profileBusy, setProfileBusy] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [res, inv, ins, tech, bnpl, pss, pays, ntfs] = await Promise.all([
        loadCollectionForUser('reservations', user.uid, false),
        loadCollectionForUser('investmentApplications', user.uid, false),
        loadCollectionForUser('insuranceApplications', user.uid, false),
        loadCollectionForUser('techOrders', user.uid, false),
        loadCollectionForUser('bnplApplications', user.uid, false),
        loadCollectionForUser('installmentPlans', user.uid, false),
        loadCollectionForUser('payments', user.uid, false),
        loadCollectionForUser('notifications', user.uid, false),
      ]);
      setReservations(res as DocRow[]);
      setInvestments(inv as DocRow[]);
      setInsuranceApps(ins as DocRow[]);
      setTechOrders(tech as DocRow[]);
      setBnplApps(bnpl as DocRow[]);
      setPlans(pss as DocRow[]);
      setPayments(pays as DocRow[]);
      setNotifications(ntfs as DocRow[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portal records.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAll();
  }, [loadAll, refreshTick]);

  useEffect(() => {
    if (!user) return;
    setProfile((p) => ({ ...p, displayName: user.displayName, email: user.email || '' }));
    void getDoc(doc(db, 'users', user.uid, 'private', 'info')).then((snap) => {
      if (snap.exists()) setProfile((p) => ({ ...p, phone: String(snap.data().phone || ''), address: String(snap.data().address || ''), company: String(snap.data().company || '') }));
    }).catch((e) => setError(e instanceof Error ? e.message : 'Unable to load profile details.'));
  }, [user]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); if (!user) return; setProfileBusy(true); setNotice('');
    try { await setDoc(doc(db, 'users', user.uid), { displayName: profile.displayName.trim().slice(0,120), updatedAt: serverTimestamp() }, { merge: true }); await setDoc(doc(db, 'users', user.uid, 'private', 'info'), { uid: user.uid, email: profile.email.trim().slice(0,160), phone: profile.phone.trim().slice(0,40), address: profile.address.trim().slice(0,300), company: profile.company.trim().slice(0,160), updatedAt: serverTimestamp() }, { merge: true }); setNotice('Profile details saved.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to save profile.'); } finally { setProfileBusy(false); }
  }

  async function openLedger(planId: string) {
    if (!user) return;
    setActivePlanId(planId);
    try {
      const entries = await loadPlanLedger(planId, user.uid, false);
      setLedgerRows(entries as DocRow[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load installment ledger.');
    }
  }

  async function handleVerifyPayment(row: DocRow) {
    setNotice('');
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken() : undefined;
      const res = await verifyGatewayPayment(
        (String(row.gateway || 'paystack') as PaymentGateway),
        String(row.reference || row.id),
        undefined,
        token,
      );
      if (!res.configured) {
        setNotice(res.message || 'Gateway secret key is not yet configured on the server.');
        return;
      }
      setNotice(
        res.verified
          ? `Gateway confirmed reference ${res.reference}. An admin will reconcile your receipt if not already marked verified.`
          : `Gateway status for ${res.reference || row.id}: ${res.status || 'unverified'}.`,
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Verification request failed.');
    }
  }

  if (!user) {
    return (
      <div className="bg-[#070707] min-h-[75vh] flex items-center justify-center px-6 py-20">
        <div className="max-w-md w-full bg-[#0E0E0E] border border-[#C8A24D]/30 p-8 text-center">
          <p className="text-xs tracking-[0.2em] text-[#C8A24D] uppercase mb-3">Client & Investor Portal</p>
          <h1 className="font-display text-3xl text-[#F6F4EE] mb-3">Sign In to Access Your Account</h1>
          <p className="text-sm text-[#BEB8AA] leading-relaxed mb-6">
            View property reservations, Highbridge applications, insurance policies, tech orders, BNPL approvals, Pay Small Small installment ledgers, and verified receipts.
          </p>
          <button
            onClick={onRequireAuth}
            className="gold-button px-7 py-3 text-sm font-semibold rounded-sm cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: PortalTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'wallet-profile', label: 'Wallet & Profile' },
    { id: 'reservations', label: 'Properties', count: reservations.length },
    { id: 'investments', label: 'Highbridge', count: investments.length },
    { id: 'insurance', label: 'Insurance', count: insuranceApps.length },
    { id: 'tech', label: 'Tech Orders', count: techOrders.length },
    { id: 'bnpl', label: 'BNPL', count: bnplApps.length },
    { id: 'installments', label: 'Pay Small Small', count: plans.length },
    { id: 'payments', label: 'Payments', count: payments.length },
    { id: 'notifications', label: 'Alerts', count: notifications.filter((n) => !n.read).length },
  ];

  const totalCommitted = investments.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  const totalBalance = plans.reduce((sum, p) => sum + Number(p.balanceAmount || 0), 0);

  return (
    <div className="bg-[#070707] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-7 mb-8">
          <div>
            <p className="text-xs text-[#C8A24D] tracking-[0.2em] uppercase mb-2">
              {isAdmin ? 'Administrator & Client Account' : 'Client & Investor Dashboard'}
            </p>
            <h1 className="font-display text-4xl text-[#F6F4EE]">
              Welcome, {user.displayName}
            </h1>
            <p className="text-xs text-[#BEB8AA] mt-1">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <button
                onClick={() => onNavigate('admin')}
                className="gold-button px-4 py-2 text-xs font-semibold rounded-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Open Admin Console</span>
              </button>
            )}
            <button
              onClick={() => void loadAll()}
              className="px-3.5 py-2 text-xs border border-white/15 text-[#F6F4EE] hover:border-[#C8A24D]/50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => void logoutUser().then(() => onNavigate('home'))}
              className="px-3.5 py-2 text-xs border border-white/15 text-[#BEB8AA] hover:text-[#F6F4EE] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="flex overflow-x-auto gap-2 pb-3 mb-8 border-b border-white/10">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setNotice(''); }}
              className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                tab === t.id
                  ? 'border-[#C8A24D] bg-[#C8A24D]/15 text-[#DFBE73]'
                  : 'border-white/10 bg-[#0E0E0E] text-[#BEB8AA] hover:text-[#F6F4EE]'
              }`}
            >
              {t.label}
              {typeof t.count === 'number' && t.count > 0 ? ` (${t.count})` : ''}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 mb-6 bg-red-950/50 border border-red-500/30 text-xs text-red-200">{error}</div>
        )}
        {notice && (
          <div className="p-4 mb-6 bg-[#17140D] border border-[#C8A24D]/35 text-xs text-[#E8CE8B]">{notice}</div>
        )}
        {loading && (
          <p className="text-xs text-[#BEB8AA] mb-4">Syncing records from Firestore...</p>
        )}

        {/* Overview */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Property Requests', val: String(reservations.length) },
                { label: 'Highbridge Applications', val: formatNaira(totalCommitted) },
                { label: 'Installment Balance', val: formatNaira(totalBalance) },
                { label: 'Payment References', val: String(payments.length) },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#0E0E0E] border border-white/10 p-6">
                  <p className="text-xs text-[#BEB8AA] mb-2">{stat.label}</p>
                  <p className="font-mono text-2xl text-[#DFBE73] tabular-nums">{stat.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <button onClick={() => onNavigate('properties')} className="p-6 text-left bg-[#0E0E0E] border border-white/10 hover:border-[#C8A24D]/45 cursor-pointer">
                <h3 className="font-display text-2xl text-[#F6F4EE] mb-1">Reserve a Plot</h3>
                <p className="text-xs text-[#BEB8AA]">Browse all 6 Brit Properties 400sqm estates.</p>
              </button>
              <button onClick={() => onNavigate('financing')} className="p-6 text-left bg-[#0E0E0E] border border-white/10 hover:border-[#C8A24D]/45 cursor-pointer">
                <h3 className="font-display text-2xl text-[#F6F4EE] mb-1">Start Pay Small Small</h3>
                <p className="text-xs text-[#BEB8AA]">Configure daily, weekly, or monthly installments.</p>
              </button>
              <button onClick={() => onNavigate('highbridge')} className="p-6 text-left bg-[#0E0E0E] border border-white/10 hover:border-[#C8A24D]/45 cursor-pointer">
                <h3 className="font-display text-2xl text-[#F6F4EE] mb-1">Buy2Flip Calculator</h3>
                <p className="text-xs text-[#BEB8AA]">Review advertised tiers & mandatory disclosures.</p>
              </button>
            </div>
          </div>
        )}

        {/* Wallet & Profile */}
        {tab === 'wallet-profile' && (
          <div className="space-y-8">
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#0E0E0E] border border-[#C8A24D]/30 p-6"><p className="text-xs text-[#BEB8AA]">Pay Small Small Paid-to-Date</p><p className="font-mono text-2xl text-[#DFBE73] mt-2">{formatNaira(plans.reduce((sum,p)=>sum+Number(p.paidAmount||0),0))}</p></div>
              <div className="bg-[#0E0E0E] border border-white/10 p-6"><p className="text-xs text-[#BEB8AA]">Outstanding Installment Balance</p><p className="font-mono text-2xl text-[#DFBE73] mt-2">{formatNaira(totalBalance)}</p></div>
              <div className="bg-[#0E0E0E] border border-white/10 p-6"><p className="text-xs text-[#BEB8AA]">Payment Records</p><p className="font-mono text-2xl text-[#DFBE73] mt-2">{payments.length}</p><p className="text-xs text-[#BEB8AA] mt-2">Payment history and receipts</p></div>
            </section>
            <p className="text-xs text-[#BEB8AA]">This account summary tracks recorded payments and installment balances. It is not a withdrawable cash balance.</p>
            <form onSubmit={saveProfile} className="bg-[#0E0E0E] border border-[#C8A24D]/30 p-6 space-y-4">
              <h2 className="font-display text-3xl">Your Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-xs text-[#BEB8AA]">Full name<input required value={profile.displayName} onChange={e=>setProfile({...profile,displayName:e.target.value})} className="block w-full mt-1 bg-[#151515] border border-white/15 p-3 text-sm text-white"/></label>
                <label className="text-xs text-[#BEB8AA]">Email<input readOnly value={profile.email} className="block w-full mt-1 bg-[#151515] border border-white/15 p-3 text-sm text-white"/></label>
                <label className="text-xs text-[#BEB8AA]">Phone<input value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} className="block w-full mt-1 bg-[#151515] border border-white/15 p-3 text-sm text-white"/></label>
                <label className="text-xs text-[#BEB8AA]">Company (optional)<input value={profile.company} onChange={e=>setProfile({...profile,company:e.target.value})} className="block w-full mt-1 bg-[#151515] border border-white/15 p-3 text-sm text-white"/></label>
              </div>
              <label className="text-xs text-[#BEB8AA]">Address<textarea rows={3} value={profile.address} onChange={e=>setProfile({...profile,address:e.target.value})} className="block w-full mt-1 bg-[#151515] border border-white/15 p-3 text-sm text-white"/></label>
              <button disabled={profileBusy} className="gold-button w-full p-3">{profileBusy?'Saving…':'Save Profile'}</button>
            </form>
            <button onClick={()=>setTab('installments')} className="gold-button px-5 py-3">View Pay Small Small Plans & Ledger</button>
          </div>
        )}

        {/* Reservations */}
        {tab === 'reservations' && (
          <div className="space-y-3">
            {reservations.length === 0 ? (
              <p className="text-sm text-[#BEB8AA]">No property reservations or inspections yet.</p>
            ) : (
              reservations.map((r) => (
                <div key={r.id} className="bg-[#0E0E0E] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#C8A24D]">{formatStatusLabel(String(r.requestType))} · {formatStatusLabel(String(r.status))}</p>
                    <h3 className="font-display text-2xl text-[#F6F4EE]">{String(r.propertyName)}</h3>
                    <p className="text-xs text-[#BEB8AA]">
                      {String(r.plots)} plot(s) · {formatNaira(Number(r.quotedAmount || 0))} · {formatStatusLabel(String(r.paymentOption))} · {formatShortDate(r.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {r.status === 'pending' && (
                      <button
                        onClick={() => void cancelOwnReservation(r.id).then(loadAll)}
                        className="px-3 py-1.5 text-xs border border-red-500/35 text-red-200 hover:bg-red-950/40 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      onClick={() =>
                        onOpenPayment({
                          amount: Number(r.quotedAmount || 100_000),
                          purpose: `${String(r.propertyName)} Reservation`,
                          relatedId: r.id,
                        })
                      }
                      className="px-3 py-1.5 text-xs border border-[#C8A24D]/45 text-[#DFBE73] cursor-pointer"
                    >
                      Pay
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Investments */}
        {tab === 'investments' && (
          <div className="space-y-3">
            {investments.length === 0 ? (
              <p className="text-sm text-[#BEB8AA]">No Highbridge investment applications yet.</p>
            ) : (
              investments.map((inv) => (
                <div key={inv.id} className="bg-[#0E0E0E] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#C8A24D]">{formatStatusLabel(String(inv.status))} · Risk Disclosure Accepted</p>
                    <h3 className="font-display text-2xl text-[#F6F4EE]">{String(inv.offeringName)}</h3>
                    <p className="text-xs text-[#BEB8AA]">
                      {String(inv.locationTier || '')} · {String(inv.tenureMonths)} months · {formatNaira(Number(inv.amount || 0))} · Illustrative {String(inv.advertisedRatePercent || 0)}% (Not guaranteed)
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#BEB8AA]">{inv.id}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Insurance */}
        {tab === 'insurance' && (
          <div className="space-y-3">
            {insuranceApps.length === 0 ? (
              <p className="text-sm text-[#BEB8AA]">No Heirs Insurance applications yet.</p>
            ) : (
              insuranceApps.map((ins) => (
                <div key={ins.id} className="bg-[#0E0E0E] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#C8A24D]">{formatStatusLabel(String(ins.status))} · {formatStatusLabel(String(ins.paymentFrequency))}</p>
                    <h3 className="font-display text-2xl text-[#F6F4EE]">{String(ins.planName)}</h3>
                    <p className="text-xs text-[#BEB8AA]">
                      Beneficiary: {String(ins.beneficiaryName)} {ins.estimatedPremium ? `· ${formatNaira(Number(ins.estimatedPremium))}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#BEB8AA]">{ins.id}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tech Orders */}
        {tab === 'tech' && (
          <div className="space-y-3">
            {techOrders.length === 0 ? (
              <p className="text-sm text-[#BEB8AA]">No Visibyl Technologies orders or quotation requests yet.</p>
            ) : (
              techOrders.map((o) => (
                <div key={o.id} className="bg-[#0E0E0E] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#C8A24D]">{formatStatusLabel(String(o.orderType))} · {formatStatusLabel(String(o.status))}</p>
                    <h3 className="font-display text-2xl text-[#F6F4EE]">{String(o.packageName)}</h3>
                    <p className="text-xs text-[#BEB8AA]">
                      {String(o.businessName)} · {String(o.sector)} {Number(o.amount) > 0 ? `· ${formatNaira(Number(o.amount))}` : '· Custom Quote'}
                    </p>
                  </div>
                  {Number(o.amount) > 0 && (
                    <button
                      onClick={() =>
                        onOpenPayment({
                          amount: Number(o.amount),
                          purpose: `Visibyl Order: ${String(o.packageName)}`,
                          relatedId: o.id,
                        })
                      }
                      className="px-3.5 py-2 text-xs border border-[#C8A24D]/45 text-[#DFBE73] cursor-pointer"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* BNPL */}
        {tab === 'bnpl' && (
          <div className="space-y-3">
            {bnplApps.length === 0 ? (
              <p className="text-sm text-[#BEB8AA]">No BNPL financing applications yet.</p>
            ) : (
              bnplApps.map((b) => (
                <div key={b.id} className="bg-[#0E0E0E] border border-white/10 p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <p className="text-xs text-[#C8A24D]">{formatStatusLabel(String(b.status))}</p>
                    <span className="font-mono text-xs text-[#BEB8AA]">{String(b.providerName)}</span>
                  </div>
                  <h3 className="font-display text-2xl text-[#F6F4EE] mb-1">{String(b.itemTitle)}</h3>
                  <p className="text-xs text-[#BEB8AA]">
                    Requested: {formatNaira(Number(b.requestedAmount || 0))} · {String(b.tenorMonths)} months · Income: {formatNaira(Number(b.monthlyIncome || 0))}/mo
                  </p>
                  {b.decisionNotes ? (
                    <p className="text-xs text-[#E8CE8B] mt-2">Provider Note: {String(b.decisionNotes)}</p>
                  ) : null}
                </div>
              ))
            )}
          </div>
        )}

        {/* Pay Small Small + Ledger */}
        {tab === 'installments' && (
          <div className="space-y-4">
            {plans.length === 0 ? (
              <p className="text-sm text-[#BEB8AA]">No Pay Small Small plans created yet.</p>
            ) : (
              plans.map((p) => {
                const isOpen = activePlanId === p.id;
                const total = Number(p.totalAmount || 1);
                const paid = Number(p.paidAmount || 0);
                const pct = Math.min(100, Math.round((paid / total) * 100));
                return (
                  <div key={p.id} className="bg-[#0E0E0E] border border-white/10 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#C8A24D]">
                          {formatStatusLabel(String(p.frequency))} · {formatStatusLabel(String(p.status))}
                        </p>
                        <h3 className="font-display text-2xl text-[#F6F4EE]">{String(p.itemTitle)}</h3>
                        <p className="text-xs text-[#BEB8AA] font-mono tabular-nums mt-1">
                          Total {formatNaira(total)} · Paid {formatNaira(paid)} · Balance {formatNaira(Number(p.balanceAmount || 0))}
                        </p>
                      </div>
                      <button
                        onClick={() => void (isOpen ? setActivePlanId(null) : openLedger(p.id))}
                        className="px-4 py-2 text-xs border border-[#C8A24D]/45 text-[#DFBE73] cursor-pointer"
                      >
                        {isOpen ? 'Hide Ledger' : 'View Ledger & Receipts'}
                      </button>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 mt-4">
                      <div className="h-full bg-[#C8A24D]" style={{ width: `${pct}%` }} />
                    </div>

                    {isOpen && (
                      <div className="mt-5 pt-5 border-t border-white/10 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-white/10 text-[#BEB8AA]">
                              <th className="py-2 pr-3">#</th>
                              <th className="py-2 pr-3">Due Date</th>
                              <th className="py-2 pr-3">Amount</th>
                              <th className="py-2 pr-3">Status</th>
                              <th className="py-2 pr-3">Receipt</th>
                              <th className="py-2">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-mono tabular-nums">
                            {ledgerRows.map((entry) => (
                              <tr key={entry.id}>
                                <td className="py-2.5 pr-3 text-[#BEB8AA]">{String(entry.sequence)}</td>
                                <td className="py-2.5 pr-3 text-[#F6F4EE]">{String(entry.dueDate)}</td>
                                <td className="py-2.5 pr-3 text-[#DFBE73]">{formatNaira(Number(entry.amount || 0))}</td>
                                <td className="py-2.5 pr-3 font-sans text-[#D1CBC0]">{formatStatusLabel(String(entry.status))}</td>
                                <td className="py-2.5 pr-3 text-[#E8CE8B]">
                                  {entry.receiptNumber ? (
                                    <span className="inline-flex items-center gap-1">
                                      <Receipt className="w-3 h-3" />
                                      {String(entry.receiptNumber)}
                                    </span>
                                  ) : '—'}
                                </td>
                                <td className="py-2.5 font-sans">
                                  {entry.status !== 'verified' ? (
                                    <button
                                      onClick={() =>
                                        onOpenPayment({
                                          amount: Number(entry.amount || 0),
                                          purpose: `Installment #${String(entry.sequence)} — ${String(p.itemTitle)}`,
                                          relatedId: `${p.id}:${entry.id}`,
                                        })
                                      }
                                      className="text-[#DFBE73] underline cursor-pointer"
                                    >
                                      Pay Installment
                                    </button>
                                  ) : (
                                    <span className="text-[#BEB8AA] inline-flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3 text-[#DFBE73]" /> Verified
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Payments */}
        {tab === 'payments' && (
          <div className="overflow-x-auto bg-[#0E0E0E] border border-white/10">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#BEB8AA]">
                  <th className="p-4">Reference</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4">Gateway</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-[#BEB8AA]">No payment records yet.</td>
                  </tr>
                ) : (
                  payments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="p-4 font-mono text-[#F6F4EE]">{String(pay.reference || pay.id)}</td>
                      <td className="p-4 text-[#D1CBC0]">{String(pay.purpose)}</td>
                      <td className="p-4 uppercase text-[#BEB8AA]">{String(pay.gateway)}</td>
                      <td className="p-4 font-mono text-[#DFBE73] tabular-nums">{formatNaira(Number(pay.amount || 0))}</td>
                      <td className="p-4 text-[#E8CE8B]">{formatStatusLabel(String(pay.status))}</td>
                      <td className="p-4">
                        <button
                          onClick={() => void handleVerifyPayment(pay)}
                          className="text-[#DFBE73] underline cursor-pointer"
                        >
                          Verify Status
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Notifications */}
        {tab === 'notifications' && (
          <div className="space-y-3">
            {notifications.length === 0 ? (
              <p className="text-sm text-[#BEB8AA]">No alerts yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-5 border flex items-start justify-between gap-4 ${
                    n.read ? 'bg-[#0B0B0B] border-white/10' : 'bg-[#12100B] border-[#C8A24D]/35'
                  }`}
                >
                  <div>
                    <p className="text-xs text-[#C8A24D] mb-0.5">{String(n.category)} · {formatShortDate(n.createdAt)}</p>
                    <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(n.title)}</h3>
                    <p className="text-xs text-[#BEB8AA] mt-1">{String(n.message)}</p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={() => void markNotificationRead(n.id).then(loadAll)}
                      className="text-xs text-[#DFBE73] underline whitespace-nowrap cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
