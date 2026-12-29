import { motion } from 'framer-motion';
import { ArrowRight, Shield, Landmark, LineChart, Cpu, Building2 } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { MEDIA, DEFAULT_CMS_BLOCKS } from '../data/catalog';
import { formatNaira } from '../lib/format';
import type { CmsBlock, PropertyItem, RouteView } from '../types/domain';

interface HomePageProps {
  properties: PropertyItem[];
  cmsBlocks: Record<string, CmsBlock>;
  onNavigate: (route: RouteView) => void;
  onSelectProperty: (propertyId: string) => void;
}

export function HomePage({
  properties,
  cmsBlocks,
  onNavigate,
  onSelectProperty,
}: HomePageProps) {
  const hero = cmsBlocks.hero || DEFAULT_CMS_BLOCKS.hero;
  const financingNotice = cmsBlocks.financing_notice || DEFAULT_CMS_BLOCKS.financing_notice;
  const featured = properties.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[82vh] flex items-center bg-[#070707] overflow-hidden border-b border-[#C8A24D]/18">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={MEDIA.heroExecutive}
            alt="Teslim Cosanostra Consult executive skyline"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070707] via-[#070707]/85 to-[#070707]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-transparent to-[#070707]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8"
          >
            <p className="text-xs font-medium tracking-[0.26em] text-[#DFBE73] uppercase mb-5">
              Strategy. Insight. Transformation.
            </p>
            <h1
              className="font-display font-semibold text-[#F6F4EE] leading-[1.06] tracking-tight mb-6 max-w-3xl"
              style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)', textWrap: 'balance' }}
            >
              {hero.headline}
            </h1>
            <p className="text-base sm:text-lg text-[#D1CBC0] leading-relaxed max-w-2xl mb-9">
              {hero.body}
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                onClick={() => onNavigate('properties')}
                className="gold-button px-7 py-3.5 text-sm font-semibold rounded-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>{hero.ctaLabel || 'Explore Opportunities'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="text-sm font-medium text-[#F6F4EE] border-b border-[#C8A24D]/60 pb-1 hover:text-[#DFBE73] transition-colors whitespace-nowrap cursor-pointer"
              >
                Schedule Consultation
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 flex justify-start lg:justify-end"
          >
            <div className="w-full max-w-[340px] bg-black border border-[#C8A24D]/35 p-3 shadow-2xl">
              <div className="aspect-[1.28/1] w-full overflow-hidden bg-black">
                <BrandMark variant="full" className="w-full h-full" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Full-width structural strip */}
      <section className="bg-[#0B0B0B] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {[
            { figure: '05', label: 'Core Business Divisions' },
            { figure: '06', label: 'Brit Properties 400sqm Estates' },
            { figure: '22', label: 'Visibyl Industry Sectors' },
            { figure: '02', label: 'Flexible Payment Pathways' },
          ].map((item) => (
            <div key={item.label} className="py-7 px-4 sm:px-7">
              <div className="font-display text-4xl text-[#DFBE73] tabular-nums">{item.figure}</div>
              <div className="text-xs text-[#BEB8AA] mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Five Pillars Asymmetric Bento Grid */}
      <section className="py-20 sm:py-24 bg-[#070707]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs text-[#C8A24D] tracking-[0.2em] uppercase mb-2">
                Integrated Advisory Group
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#F6F4EE] leading-tight">
                Five Disciplines, One Strategic Desk
              </h2>
            </div>
            <button
              onClick={() => onNavigate('about')}
              className="text-sm text-[#DFBE73] hover:text-[#F6F4EE] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>About the firm</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Large Brit Properties anchor card */}
            <button
              onClick={() => onNavigate('properties')}
              className="group lg:col-span-2 text-left bg-[#0F0F0F] border border-white/10 hover:border-[#C8A24D]/50 transition-colors overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="h-64 w-full overflow-hidden relative">
                <ImageWithFallback
                  src={MEDIA.imoleGardens}
                  alt="Brit Properties gated estates"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-transparent to-transparent" />
              </div>
              <div className="p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#C8A24D] mb-2">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Brit Properties · 400sqm Residential Plots</span>
                  </div>
                  <h3 className="font-display text-3xl text-[#F6F4EE] mb-2">
                    Verified Estates Across Six Growth Corridors
                  </h3>
                  <p className="text-sm text-[#BEB8AA] max-w-xl leading-relaxed">
                    Imole Gardens, Britwood Park, Olive City Phase 2, Palm Spring Estate, Bethel Homes Phase 2, and Adun Estate—with inspection booking, plot reservations, and monthly plans.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFBE73]">
                  View estates & pricing <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            {/* Consulting */}
            <button
              onClick={() => onNavigate('consulting')}
              className="group text-left bg-[#0F0F0F] border border-white/10 hover:border-[#C8A24D]/50 transition-colors p-7 flex flex-col justify-between cursor-pointer"
            >
              <div>
                <LineChart className="w-5 h-5 text-[#C8A24D] mb-5" />
                <p className="text-xs text-[#BEB8AA] mb-1">01 · Executive Advisory</p>
                <h3 className="font-display text-3xl text-[#F6F4EE] mb-3">Business Consulting</h3>
                <p className="text-sm text-[#BEB8AA] leading-relaxed">
                  Real estate strategy, digital transformation, business development, enterprise sales, applied leadership psychology, insurance advisory, and asset protection.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFBE73]">
                Explore 7 disciplines <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            {/* Highbridge Group */}
            <button
              onClick={() => onNavigate('highbridge')}
              className="group text-left bg-[#0F0F0F] border border-white/10 hover:border-[#C8A24D]/50 transition-colors overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="h-44 w-full overflow-hidden">
                <ImageWithFallback
                  src={MEDIA.highbridgeTwinGate}
                  alt="Highbridge Group Twin Gate Centre"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#C8A24D] mb-1.5">
                    <Landmark className="w-3.5 h-3.5" />
                    <span>02 · Real Estate Development & Co-Investment</span>
                  </div>
                  <h3 className="font-display text-2xl text-[#F6F4EE] mb-2">Highbridge Group</h3>
                  <p className="text-sm text-[#BEB8AA] leading-relaxed">
                    Twin Gate Centre commercial hub, Buy2Flip co-investment calculator, and Iseyin Hills & Resorts with full risk disclosures.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFBE73]">
                  Open investment desk <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            {/* Heirs Insurance */}
            <button
              onClick={() => onNavigate('insurance')}
              className="group text-left bg-[#0F0F0F] border border-white/10 hover:border-[#C8A24D]/50 transition-colors overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="h-44 w-full overflow-hidden">
                <ImageWithFallback
                  src={MEDIA.heirsProtection}
                  alt="Heirs Insurance protection plans"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#C8A24D] mb-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    <span>03 · Protection & Risk Advisory</span>
                  </div>
                  <h3 className="font-display text-2xl text-[#F6F4EE] mb-2">Heirs Insurance</h3>
                  <p className="text-sm text-[#BEB8AA] leading-relaxed">
                    MyHeirs (₦5K/mo), Heirs Surgery Care (up to ₦50M advertised cover), Triple Pay (₦5K/mo), and Comprehensive Motor cover.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFBE73]">
                  Compare protection plans <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            {/* Visibyl Technologies */}
            <button
              onClick={() => onNavigate('tech')}
              className="group text-left bg-[#0F0F0F] border border-white/10 hover:border-[#C8A24D]/50 transition-colors overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="h-44 w-full overflow-hidden">
                <ImageWithFallback
                  src={MEDIA.visibylStudio}
                  alt="Visibyl Technologies studio"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#C8A24D] mb-1.5">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>04 · Web & Automation Systems</span>
                  </div>
                  <h3 className="font-display text-2xl text-[#F6F4EE] mb-2">Visibyl Technologies</h3>
                  <p className="text-sm text-[#BEB8AA] leading-relaxed">
                    Turnkey ₦300K and ₦500K website & automation packages built for 22 distinct business sectors across Nigeria.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFBE73]">
                  Browse 22 sectors <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Ivory Luxury Contrast Band — Separate Financing Options */}
      <section className="py-20 sm:py-24 bg-[#F6F4EE] text-[#111111]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#8E6D28] uppercase mb-2">
              Structured Purchasing Flexibility
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-[#0A0A0A] leading-tight mb-4">
              {financingNotice.headline}
            </h2>
            <p className="text-sm sm:text-base text-[#3D3A34] leading-relaxed">
              {financingNotice.body}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-black/10 p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#8E6D28] mb-2">Pathway 01 · Credit Reviewed</p>
                <h3 className="font-display text-3xl text-[#0A0A0A] mb-3">Buy Now Pay Later (BNPL)</h3>
                <p className="text-sm text-[#4A463E] leading-relaxed mb-5">
                  Submit a financing application for eligible real estate, technology, or advisory engagements. Subject to independent credit provider underwriting and approval prior to disbursement.
                </p>
                <ul className="text-sm text-[#2A2823] space-y-2 mb-7">
                  <li>· Formal income & tenor review</li>
                  <li>· Clear provider approval status tracking</li>
                  <li>· No automatic or instant mock approvals</li>
                </ul>
              </div>
              <button
                onClick={() => onNavigate('financing')}
                className="self-start bg-[#0B0B0B] text-[#F6F4EE] px-6 py-3 text-xs font-semibold hover:bg-[#1E1C17] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Apply for BNPL</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-[#0C0C0C] text-[#F6F4EE] border border-[#C8A24D]/35 p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#DFBE73] mb-2">Pathway 02 · Configurable Ledger</p>
                <h3 className="font-display text-3xl text-[#F6F4EE] mb-3">Pay Small Small</h3>
                <p className="text-sm text-[#BEB8AA] leading-relaxed mb-5">
                  Configure your deposit and pay steadily in daily, weekly, or monthly installments. Track every due date, running balance, verified payment reference, and receipt inside your Client Portal.
                </p>
                <ul className="text-sm text-[#E5E0D5] space-y-2 mb-7">
                  <li>· Custom deposit & frequency calculator</li>
                  <li>· Generated installment schedule & ledger</li>
                  <li>· Verified gateway receipts & payment history</li>
                </ul>
              </div>
              <button
                onClick={() => onNavigate('financing')}
                className="self-start gold-button px-6 py-3 text-xs font-semibold rounded-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Configure Pay Small Small</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Estates Preview */}
      <section className="py-20 sm:py-24 bg-[#070707]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs text-[#C8A24D] tracking-[0.2em] uppercase mb-2">
                Featured Brit Properties
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#F6F4EE]">
                Signature 400sqm Land Opportunities
              </h2>
            </div>
            <button
              onClick={() => onNavigate('properties')}
              className="text-sm text-[#DFBE73] hover:text-[#F6F4EE] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>See all 6 estates</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((prop) => (
              <div
                key={prop.id}
                className="bg-[#0F0F0F] border border-white/10 hover:border-[#C8A24D]/45 transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <ImageWithFallback
                    src={prop.imageUrl}
                    alt={`${prop.name} in ${prop.location}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#BEB8AA] mb-1.5">
                      {prop.location} · {prop.plotSize} · {prop.status}
                    </p>
                    <h3 className="font-display text-2xl text-[#F6F4EE] mb-2">{prop.name}</h3>
                    <p className="font-mono text-lg text-[#DFBE73] tabular-nums mb-3">
                      {formatNaira(prop.price)}
                    </p>
                    <p className="text-xs text-[#BEB8AA] leading-relaxed line-clamp-3">
                      {prop.summary}
                    </p>
                  </div>
                  <button
                    onClick={() => onSelectProperty(prop.id)}
                    className="mt-5 self-start text-xs font-semibold text-[#F6F4EE] border-b border-[#C8A24D]/60 pb-0.5 hover:text-[#DFBE73] cursor-pointer"
                  >
                    Inspect & Reserve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
