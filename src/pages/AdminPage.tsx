import { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw, Trash2, CheckCircle2, Pencil, Upload } from 'lucide-react';
import {
  adminDeleteProperty,
  adminSaveCmsBlock,
  adminSaveProperty,
  adminUpdateRecordStatus,
  adminVerifyInstallmentPayment,
  loadAdminUsers,
  loadCollectionForUser,
  loadPlanLedger,
} from '../lib/db';
import { fetchGatewayConfig, type GatewayConfigResponse } from '../lib/payments';
import { exportRowsToCsv, formatNaira, formatStatusLabel } from '../lib/format';
import { DEFAULT_CMS_BLOCKS, MEDIA } from '../data/catalog';
import type { CmsBlock, PropertyItem, RouteView, UserProfile } from '../types/domain';\nimport { DivisionProductsManager } from './DivisionProductsManager';

type AdminTab =
  | 'overview'
  | 'customers'
  | 'properties'
  | 'reservations'
  | 'investments'
  | 'bnpl'
  | 'installments'
  | 'insurance'
  | 'tech'
  | 'enquiries'
  | 'payments'
  | 'cms'\n  | 'divisionProducts';

interface AdminPageProps {
  user: UserProfile | null;
  isAdmin: boolean;
  properties: PropertyItem[];
  cmsBlocks: Record<string, CmsBlock>;
  onNavigate: (route: RouteView) => void;
  onRefreshCatalog: () => void;
}

type DocRow = Record<string, unknown> & { id: string };

export function AdminPage({
  user,
  isAdmin,
  properties,
  cmsBlocks,
  onNavigate,
  onRefreshCatalog,
}: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [gatewayCfg, setGatewayCfg] = useState<GatewayConfigResponse | null>(null);

  const [customers, setCustomers] = useState<DocRow[]>([]);
  const [reservations, setReservations] = useState<DocRow[]>([]);
  const [investments, setInvestments] = useState<DocRow[]>([]);
  const [bnplApps, setBnplApps] = useState<DocRow[]>([]);
  const [plans, setPlans] = useState<DocRow[]>([]);
  const [insuranceApps, setInsuranceApps] = useState<DocRow[]>([]);
  const [techOrders, setTechOrders] = useState<DocRow[]>([]);
  const [enquiries, setEnquiries] = useState<DocRow[]>([]);
  const [payments, setPayments] = useState<DocRow[]>([]);

  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [ledgerRows, setLedgerRows] = useState<DocRow[]>([]);

  // Property form stays collapsed until admin opens it.
  const [propertyFormOpen, setPropertyFormOpen] = useState(false);
  const [propForm, setPropForm] = useState({
    id: '',
    name: '',
    location: '',
    state: 'Lagos',
    plotSize: '400sqm',
    price: 2_000_000,
    monthlyPlan: 0,
    titleDoc: 'Survey & Deed of Assignment',
    status: 'Available' as PropertyItem['status'],
    summary: '',
    imageUrl: MEDIA.imoleGardens,
  });

  // CMS edit form
  const [cmsSlug, setCmsSlug] = useState('hero');
  const [cmsHeadline, setCmsHeadline] = useState(cmsBlocks.hero?.headline || DEFAULT_CMS_BLOCKS.hero.headline);
  const [cmsBody, setCmsBody] = useState(cmsBlocks.hero?.body || DEFAULT_CMS_BLOCKS.hero.body);
  const [cmsCta, setCmsCta] = useState(cmsBlocks.hero?.ctaLabel || DEFAULT_CMS_BLOCKS.hero.ctaLabel || '');

  const loadAll = useCallback(async () => {
    if (!user || !isAdmin) return;
    setBusy(true);
    try {
      const [u, r, inv, b, p, ins, t, e, pay, cfg] = await Promise.all([
        loadAdminUsers(),
        loadCollectionForUser('reservations', user.uid, true),
        loadCollectionForUser('investmentApplications', user.uid, true),
        loadCollectionForUser('bnplApplications', user.uid, true),
        loadCollectionForUser('installmentPlans', user.uid, true),
        loadCollectionForUser('insuranceApplications', user.uid, true),
        loadCollectionForUser('techOrders', user.uid, true),
        loadCollectionForUser('enquiries', user.uid, true),
        loadCollectionForUser('payments', user.uid, true),
        fetchGatewayConfig(),
      ]);
      setCustomers(u as DocRow[]);
      setReservations(r as DocRow[]);
      setInvestments(inv as DocRow[]);
      setBnplApps(b as DocRow[]);
      setPlans(p as DocRow[]);
      setInsuranceApps(ins as DocRow[]);
      setTechOrders(t as DocRow[]);
      setEnquiries(e as DocRow[]);
      setPayments(pay as DocRow[]);
      setGatewayCfg(cfg);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setBusy(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    const b = cmsBlocks[cmsSlug] || DEFAULT_CMS_BLOCKS[cmsSlug];
    if (b) {
      setCmsHeadline(b.headline);
      setCmsBody(b.body);
      setCmsCta(b.ctaLabel || '');
    }
  }, [cmsSlug, cmsBlocks]);

  if (!user || !isAdmin) {
    return (
      <div className="bg-[#070707] min-h-[70vh] flex items-center justify-center px-6 py-20">
        <div className="max-w-md bg-[#0E0E0E] border border-[#C8A24D]/30 p-8 text-center">
          <h1 className="font-display text-3xl text-[#F6F4EE] mb-3">Administrator Access Required</h1>
          <p className="text-sm text-[#BEB8AA] mb-6">
            This console is restricted to administrator accounts.
          </p>
          <button
            onClick={() => onNavigate('portal')}
            className="gold-button px-6 py-2.5 text-xs font-semibold rounded-sm cursor-pointer"
          >
            Return to Client Portal
          </button>
        </div>
      </div>
    );
  }

  async function handleSaveProperty(e: React.FormEvent) {
    e.preventDefault();
    if (!propForm.name.trim() || !propForm.location.trim()) return;
    setBusy(true);
    try {
      await adminSaveProperty({
        ...propForm,
        id: propForm.id || propForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      });
      onRefreshCatalog();
      setNotice(`${propForm.id ? 'Updated' : 'Saved'} estate "${propForm.name}".`);
      setPropertyFormOpen(false);
      setPropForm({
        id: '',
        name: '',
        location: '',
        state: 'Lagos',
        plotSize: '400sqm',
        price: 2_000_000,
        monthlyPlan: 0,
        titleDoc: 'Survey & Deed of Assignment',
        status: 'Available',
        summary: '',
        imageUrl: MEDIA.imoleGardens,
      });
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveCms(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await adminSaveCmsBlock({
        slug: cmsSlug,
        headline: cmsHeadline,
        body: cmsBody,
        ctaLabel: cmsCta,
      });
      onRefreshCatalog();
      setNotice(`Updated CMS section "${cmsSlug}".`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'CMS update failed.');
    } finally {
      setBusy(false);
    }
  }

  async function openPlanLedger(planId: string) {
    if (!user) return;
    setExpandedPlan(planId);
    const rows = await loadPlanLedger(planId, user.uid, true);
    setLedgerRows(rows as DocRow[]);
  }

  const verifiedTotal = payments
    .filter((p) => p.status === 'verified')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Reports' },
    { id: 'customers', label: `Customers (${customers.length})` },
    { id: 'properties', label: `Properties (${properties.length})` },
    { id: 'reservations', label: `Reservations (${reservations.length})` },
    { id: 'investments', label: `Highbridge (${investments.length})` },
    { id: 'bnpl', label: `BNPL (${bnplApps.length})` },
    { id: 'installments', label: `Ledgers (${plans.length})` },
    { id: 'insurance', label: `Insurance (${insuranceApps.length})` },
    { id: 'tech', label: `Tech Orders (${techOrders.length})` },
    { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
    { id: 'payments', label: `Payments (${payments.length})` },
    { id: 'cms', label: 'CMS' },\n    { id: 'divisionProducts', label: 'Division Listings' },
  ];

  return (
    <div className="bg-[#070707] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-white/10 pb-6 mb-8">
          <div>
            <p className="text-xs text-[#C8A24D] tracking-[0.2em] uppercase mb-2">Role-Based Admin Console</p>
            <h1 className="font-display text-4xl text-[#F6F4EE]">Teslim Cosanostra Operations</h1>
            <p className="text-xs text-[#BEB8AA] mt-1">Administrator account: {user.email}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => void loadAll()}
              className="px-3.5 py-2 text-xs border border-white/15 text-[#F6F4EE] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="flex overflow-x-auto gap-2 pb-3 mb-7 border-b border-white/10">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'border-[#C8A24D] bg-[#C8A24D]/15 text-[#DFBE73]'
                  : 'border-white/10 bg-[#0E0E0E] text-[#BEB8AA] hover:text-[#F6F4EE]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {notice && (
          <div className="p-3.5 mb-6 bg-[#17140D] border border-[#C8A24D]/35 text-xs text-[#E8CE8B]">{notice}</div>
        )}

        {/* Overview & Reports */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Verified Revenue', val: formatNaira(verifiedTotal) },
                { label: 'Registered Customers', val: String(customers.length) },
                { label: 'Pending BNPL Reviews', val: String(bnplApps.filter((b) => b.status === 'pending_provider_review').length) },
                { label: 'Open Enquiries', val: String(enquiries.filter((e) => e.status === 'new').length) },
              ].map((k) => (
                <div key={k.label} className="bg-[#0E0E0E] border border-white/10 p-6">
                  <p className="text-xs text-[#BEB8AA] mb-1.5">{k.label}</p>
                  <p className="font-mono text-2xl text-[#DFBE73] tabular-nums">{k.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0E0E0E] border border-white/10 p-6 space-y-3">
                <h2 className="font-display text-2xl text-[#F6F4EE]">Payment Gateway Status</h2>
                <p className="text-xs text-[#BEB8AA]">
                  Paystack: <span className="text-[#DFBE73]">{gatewayCfg?.paystackConfigured ? 'Active' : 'Not connected'}</span>
                </p>
                <p className="text-xs text-[#BEB8AA]">
                  Flutterwave: <span className="text-[#DFBE73]">{gatewayCfg?.flutterwaveConfigured ? 'Active' : 'Not connected'}</span>
                </p>
                <p className="text-[11px] text-[#BEB8AA]/80 pt-2">
                  Payments are securely processed through our payment partners.
                </p>
              </div>

              <div className="bg-[#0E0E0E] border border-white/10 p-6 space-y-3">
                <h2 className="font-display text-2xl text-[#F6F4EE]">Export CSV Reports</h2>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    onClick={() => exportRowsToCsv('tcc-payments.csv', payments)}
                    className="px-3.5 py-2 text-xs border border-white/15 text-[#F6F4EE] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Payments CSV
                  </button>
                  <button
                    onClick={() => exportRowsToCsv('tcc-enquiries.csv', enquiries)}
                    className="px-3.5 py-2 text-xs border border-white/15 text-[#F6F4EE] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Enquiries CSV
                  </button>
                  <button
                    onClick={() => exportRowsToCsv('tcc-investments.csv', investments)}
                    className="px-3.5 py-2 text-xs border border-white/15 text-[#F6F4EE] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Investments CSV
                  </button>
                  <button
                    onClick={() => exportRowsToCsv('tcc-bnpl.csv', bnplApps)}
                    className="px-3.5 py-2 text-xs border border-white/15 text-[#F6F4EE] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> BNPL CSV
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Customers */}
        {tab === 'customers' && (
          <div className="bg-[#0E0E0E] border border-white/10 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#BEB8AA]">
                  <th className="p-4">Name</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">User ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 text-[#F6F4EE]">{String(c.displayName || 'Client')}</td>
                    <td className="p-4 text-[#DFBE73]">{formatStatusLabel(String(c.role || 'customer'))}</td>
                    <td className="p-4 font-mono text-[#BEB8AA]">{c.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Properties CRUD */}
        {tab === 'properties' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <button
                type="button"
                onClick={() => {
                  setPropForm({ id: '', name: '', location: '', state: 'Lagos', plotSize: '400sqm', price: 2_000_000, monthlyPlan: 0, titleDoc: 'Survey & Deed of Assignment', status: 'Available', summary: '', imageUrl: MEDIA.imoleGardens });
                  setPropertyFormOpen((open) => !open);
                }}
                className="w-full gold-button py-3 text-sm font-semibold rounded-sm cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" /> Upload Products
              </button>
              {propertyFormOpen && <form onSubmit={handleSaveProperty} className="bg-[#0E0E0E] border border-[#C8A24D]/30 p-6 space-y-3">
              <h2 className="font-display text-2xl text-[#F6F4EE] mb-2">{propForm.id ? "Edit Product / Estate" : "Add Product / Estate"}</h2>
              <input
                type="text"
                required
                placeholder="Estate Name"
                value={propForm.name}
                onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
                className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-xs text-[#F6F4EE]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Location"
                  value={propForm.location}
                  onChange={(e) => setPropForm({ ...propForm, location: e.target.value })}
                  className="bg-[#151515] border border-white/15 px-3 py-2 text-xs text-[#F6F4EE]"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={propForm.state}
                  onChange={(e) => setPropForm({ ...propForm, state: e.target.value })}
                  className="bg-[#151515] border border-white/15 px-3 py-2 text-xs text-[#F6F4EE]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Outright Price (₦)"
                  value={propForm.price}
                  onChange={(e) => setPropForm({ ...propForm, price: Number(e.target.value) || 0 })}
                  className="bg-[#151515] border border-white/15 px-3 py-2 text-xs font-mono text-[#F6F4EE]"
                />
                <input
                  type="number"
                  placeholder="Monthly Plan (₦ optional)"
                  value={propForm.monthlyPlan}
                  onChange={(e) => setPropForm({ ...propForm, monthlyPlan: Number(e.target.value) || 0 })}
                  className="bg-[#151515] border border-white/15 px-3 py-2 text-xs font-mono text-[#F6F4EE]"
                />
              </div>
              <select
                value={propForm.status}
                onChange={(e) => setPropForm({ ...propForm, status: e.target.value as PropertyItem['status'] })}
                className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-xs text-[#F6F4EE]"
              >
                <option value="Available">Available</option>
                <option value="Limited Plots">Limited Plots</option>
                <option value="Sold Out">Sold Out</option>
              </select>
              <textarea
                rows={3}
                required
                placeholder="Property summary..."
                value={propForm.summary}
                onChange={(e) => setPropForm({ ...propForm, summary: e.target.value })}
                className="w-full bg-[#151515] border border-white/15 px-3 py-2 text-xs text-[#F6F4EE]"
              />
              <button type="submit" className="w-full gold-button py-2.5 text-xs font-semibold rounded-sm cursor-pointer">
                {busy ? "Saving…" : propForm.id ? "Update Product" : "Save Product"}
              </button>
              <button type="button" onClick={() => setPropertyFormOpen(false)} className="w-full px-4 py-2 text-xs border border-white/15 text-[#BEB8AA] cursor-pointer">Cancel</button>
            </form>}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {properties.map((p) => (
                <div key={p.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl text-[#F6F4EE]">{p.name}</h3>
                    <p className="text-xs text-[#BEB8AA]">
                      {p.location} · {formatNaira(p.price)} · {p.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPropForm({ id: p.id, name: p.name, location: p.location, state: p.state || 'Lagos', plotSize: p.plotSize || '400sqm', price: p.price, monthlyPlan: p.monthlyPlan || 0, titleDoc: p.titleDoc || 'Survey & Deed of Assignment', status: p.status, summary: p.summary || '', imageUrl: p.imageUrl || MEDIA.imoleGardens });
                        setPropertyFormOpen(true);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="p-2 text-[#DFBE73] hover:text-[#F6F4EE] cursor-pointer"
                      aria-label={`Edit ${p.name}`}
                    ><Pencil className="w-4 h-4" /></button>
                    <button
                      onClick={() => void adminDeleteProperty(p.id).then(onRefreshCatalog)}
                      className="p-2 text-red-300 hover:text-red-200 cursor-pointer"
                      aria-label={`Delete ${p.name}`}
                    ><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Generic Status Management Tables */}
        {tab === 'reservations' && (
          <div className="space-y-3">
            {reservations.map((r) => (
              <div key={r.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(r.propertyName)} ({String(r.plots)} plot)</h3>
                  <p className="text-xs text-[#BEB8AA]">{String(r.requestType)} · {formatNaira(Number(r.quotedAmount || 0))} · Current: {String(r.status)}</p>
                </div>
                <select
                  value={String(r.status)}
                  onChange={(e) => void adminUpdateRecordStatus('reservations', r.id, { status: e.target.value }).then(loadAll)}
                  className="bg-[#151515] border border-white/15 px-3 py-1.5 text-xs text-[#F6F4EE]"
                >
                  <option value="pending">pending</option>
                  <option value="scheduled">scheduled</option>
                  <option value="reserved">reserved</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'investments' && (
          <div className="space-y-3">
            {investments.map((inv) => (
              <div key={inv.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(inv.offeringName)} — {formatNaira(Number(inv.amount || 0))}</h3>
                  <p className="text-xs text-[#BEB8AA]">{String(inv.locationTier)} · {String(inv.tenureMonths)} mo · Status: {String(inv.status)}</p>
                </div>
                <select
                  value={String(inv.status)}
                  onChange={(e) => void adminUpdateRecordStatus('investmentApplications', inv.id, { status: e.target.value }).then(loadAll)}
                  className="bg-[#151515] border border-white/15 px-3 py-1.5 text-xs text-[#F6F4EE]"
                >
                  <option value="submitted">submitted</option>
                  <option value="under_review">under_review</option>
                  <option value="approved">approved</option>
                  <option value="active">active</option>
                  <option value="matured">matured</option>
                  <option value="declined">declined</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'bnpl' && (
          <div className="space-y-3">
            {bnplApps.map((b) => (
              <div key={b.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(b.itemTitle)} — {formatNaira(Number(b.requestedAmount || 0))}</h3>
                  <p className="text-xs text-[#BEB8AA]">{String(b.providerName)} · Income {formatNaira(Number(b.monthlyIncome || 0))}/mo · Status: {String(b.status)}</p>
                </div>
                <select
                  value={String(b.status)}
                  onChange={(e) =>
                    void adminUpdateRecordStatus('bnplApplications', b.id, {
                      status: e.target.value,
                      decisionNotes: `Updated by admin to ${formatStatusLabel(e.target.value)}`,
                    }).then(loadAll)
                  }
                  className="bg-[#151515] border border-white/15 px-3 py-1.5 text-xs text-[#F6F4EE]"
                >
                  <option value="pending_provider_review">pending_provider_review</option>
                  <option value="under_verification">under_verification</option>
                  <option value="approved">approved</option>
                  <option value="disbursed">disbursed</option>
                  <option value="declined">declined</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'installments' && (
          <div className="space-y-4">
            {plans.map((p) => (
              <div key={p.id} className="bg-[#0E0E0E] border border-white/10 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(p.itemTitle)}</h3>
                    <p className="text-xs text-[#BEB8AA] font-mono">
                      Paid {formatNaira(Number(p.paidAmount || 0))} / {formatNaira(Number(p.totalAmount || 0))} · Bal {formatNaira(Number(p.balanceAmount || 0))}
                    </p>
                  </div>
                  <button
                    onClick={() => void openPlanLedger(p.id)}
                    className="px-3 py-1.5 text-xs border border-[#C8A24D]/45 text-[#DFBE73] cursor-pointer"
                  >
                    Manage Ledger
                  </button>
                </div>
                {expandedPlan === p.id && (
                  <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                    {ledgerRows.map((entry) => (
                      <div key={entry.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
                        <span className="font-mono text-[#F6F4EE]">
                          #{String(entry.sequence)} · {String(entry.dueDate)} · {formatNaira(Number(entry.amount || 0))}
                        </span>
                        {entry.status === 'verified' ? (
                          <span className="text-[#DFBE73] inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {String(entry.receiptNumber)}
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              void adminVerifyInstallmentPayment({
                                planId: p.id,
                                entryId: entry.id,
                                entryAmount: Number(entry.amount || 0),
                                currentPaid: Number(p.paidAmount || 0),
                                totalAmount: Number(p.totalAmount || 0),
                                gatewayReference: `ADM-${Date.now().toString(36).toUpperCase()}`,
                                userId: String(p.userId),
                              }).then(async () => {
                                await loadAll();
                                await openPlanLedger(p.id);
                              })
                            }
                            className="text-[#DFBE73] underline cursor-pointer"
                          >
                            Verify & Issue Receipt
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'insurance' && (
          <div className="space-y-3">
            {insuranceApps.map((ins) => (
              <div key={ins.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(ins.planName)} — {String(ins.beneficiaryName)}</h3>
                  <p className="text-xs text-[#BEB8AA]">{String(ins.paymentFrequency)} · {String(ins.status)}</p>
                </div>
                <select
                  value={String(ins.status)}
                  onChange={(e) => void adminUpdateRecordStatus('insuranceApplications', ins.id, { status: e.target.value }).then(loadAll)}
                  className="bg-[#151515] border border-white/15 px-3 py-1.5 text-xs text-[#F6F4EE]"
                >
                  <option value="submitted">submitted</option>
                  <option value="underwriting">underwriting</option>
                  <option value="active">active</option>
                  <option value="declined">declined</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'tech' && (
          <div className="space-y-3">
            {techOrders.map((o) => (
              <div key={o.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(o.packageName)} — {String(o.businessName)}</h3>
                  <p className="text-xs text-[#BEB8AA]">{String(o.sector)} · {String(o.orderType)} · {String(o.status)}</p>
                </div>
                <select
                  value={String(o.status)}
                  onChange={(e) => void adminUpdateRecordStatus('techOrders', o.id, { status: e.target.value }).then(loadAll)}
                  className="bg-[#151515] border border-white/15 px-3 py-1.5 text-xs text-[#F6F4EE]"
                >
                  <option value="submitted">submitted</option>
                  <option value="quoted">quoted</option>
                  <option value="in_progress">in_progress</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="space-y-3">
            {enquiries.map((e) => (
              <div key={e.id} className="bg-[#0E0E0E] border border-white/10 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F6F4EE]">{String(e.subject)}</h3>
                    <p className="text-xs text-[#C8A24D]">{String(e.fullName)} · {String(e.email)} · {String(e.division)}</p>
                  </div>
                  <select
                    value={String(e.status)}
                    onChange={(ev) => void adminUpdateRecordStatus('enquiries', e.id, { status: ev.target.value }).then(loadAll)}
                    className="bg-[#151515] border border-white/15 px-3 py-1.5 text-xs text-[#F6F4EE]"
                  >
                    <option value="new">new</option>
                    <option value="reviewing">reviewing</option>
                    <option value="responded">responded</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
                <p className="text-xs text-[#BEB8AA] leading-relaxed">{String(e.message)}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'payments' && (
          <div className="space-y-3">
            {payments.map((pay) => (
              <div key={pay.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-mono text-sm text-[#F6F4EE]">{String(pay.reference || pay.id)} — {formatNaira(Number(pay.amount || 0))}</h3>
                  <p className="text-xs text-[#BEB8AA]">{String(pay.purpose)} · {String(pay.gateway).toUpperCase()} · {String(pay.status)}</p>
                </div>
                <select
                  value={String(pay.status)}
                  onChange={(e) =>
                    void adminUpdateRecordStatus('payments', pay.id, {
                      status: e.target.value,
                      ...(e.target.value === 'verified'
                        ? { receiptNumber: `RCP-${Date.now().toString(36).toUpperCase()}`, verifiedAt: new Date().toISOString().slice(0, 10) }
                        : {}),
                    }).then(loadAll)
                  }
                  className="bg-[#151515] border border-white/15 px-3 py-1.5 text-xs text-[#F6F4EE]"
                >
                  <option value="initialized">initialized</option>
                  <option value="pending_verification">pending_verification</option>
                  <option value="verified">verified</option>
                  <option value="failed">failed</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'divisionProducts' && <DivisionProductsManager />}\n\n        {tab === 'cms' && (
          <form onSubmit={handleSaveCms} className="max-w-2xl bg-[#0E0E0E] border border-[#C8A24D]/30 p-7 space-y-4">
            <h2 className="font-display text-3xl text-[#F6F4EE]">Site Content Manager (CMS)</h2>
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Content Section</label>
              <select
                value={cmsSlug}
                onChange={(e) => setCmsSlug(e.target.value)}
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              >
                <option value="hero">Homepage Hero</option>
                <option value="about">About Firm Summary</option>
                <option value="financing_notice">Financing Notice Band</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Headline</label>
              <input
                type="text"
                required
                value={cmsHeadline}
                onChange={(e) => setCmsHeadline(e.target.value)}
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Body Copy</label>
              <textarea
                rows={4}
                required
                value={cmsBody}
                onChange={(e) => setCmsBody(e.target.value)}
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Primary Button Label</label>
              <input
                type="text"
                value={cmsCta}
                onChange={(e) => setCmsCta(e.target.value)}
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE]"
              />
            </div>
            <button type="submit" disabled={busy} className="gold-button px-7 py-3 text-sm font-semibold rounded-sm cursor-pointer">
              Publish CMS Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
