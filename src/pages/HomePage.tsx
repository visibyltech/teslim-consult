import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ArrowRight, Shield, Landmark, LineChart, Cpu, Building2, BriefcaseBusiness, ChevronRight } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { MEDIA, DEFAULT_CMS_BLOCKS, VISIBYL_SECTORS } from '../data/catalog';
import { formatNaira } from '../lib/format';
import type { CmsBlock, PropertyItem, RouteView } from '../types/domain';

interface HomePageProps {
  properties: PropertyItem[];
  cmsBlocks: Record<string, CmsBlock>;
  onNavigate: (route: RouteView) => void;
  onSelectProperty: (propertyId: string) => void;
}

const divisions = [
  { no: '01', title: 'Business Consulting', eyebrow: 'Strategy & Advisory', text: 'Business growth, real estate strategy, enterprise sales, leadership and transformation.', image: MEDIA.heroExecutive, route: 'consulting' as RouteView, icon: LineChart, action: 'Explore consulting' },
  { no: '02', title: 'Brit Properties', eyebrow: 'Land & Real Estate', text: 'Explore residential estates, 400sqm plots, inspections and flexible purchase plans.', image: MEDIA.imoleGardens, route: 'properties' as RouteView, icon: Building2, action: 'Explore properties' },
  { no: '03', title: 'Highbridge Group', eyebrow: 'Development & Investment', text: 'Commercial property, Buy2Flip opportunities and mixed-use developments.', image: MEDIA.highbridgeTwinGate, route: 'highbridge' as RouteView, icon: Landmark, action: 'View investments' },
  { no: '04', title: 'Heirs Insurance', eyebrow: 'Protection & Financial Plans', text: 'Explore family, medical, savings-linked and comprehensive motor protection.', image: MEDIA.heirsProtection, route: 'insurance' as RouteView, icon: Shield, action: 'Explore insurance' },
  { no: '05', title: 'Visibyl Technologies', eyebrow: 'Digital Business Solutions', text: 'Websites, customer portals, payment integrations and business automation.', image: MEDIA.visibylStudio, route: 'tech' as RouteView, icon: Cpu, action: 'Explore technology' },
  { no: '06', title: 'Cosanostra Leisure', eyebrow: 'Tattoo Art & Fitness', text: 'Personal storytelling through tattoo artistry, and guided fitness for stronger, healthier living.', image: MEDIA.heroExecutive, route: 'leisure' as RouteView, icon: BriefcaseBusiness, action: 'Explore leisure' },
];

export function HomePage({ properties, cmsBlocks, onNavigate, onSelectProperty }: HomePageProps) {
  const hero = cmsBlocks.hero || DEFAULT_CMS_BLOCKS.hero;
  const financingNotice = cmsBlocks.financing_notice || DEFAULT_CMS_BLOCKS.financing_notice;
  const featured = properties.slice(0, 6);
  const heroSlides = [MEDIA.heroExecutive, MEDIA.highbridgeTwinGate, MEDIA.imoleGardens, MEDIA.visibylStudio];
  const [heroSlide, setHeroSlide] = useState(0);
  useEffect(() => { const timer = window.setInterval(() => setHeroSlide((s) => (s + 1) % heroSlides.length), 4500); return () => window.clearInterval(timer); }, []);

  return (
    <div className="bg-[#080807]">
            <section className="relative overflow-hidden border-b border-[#C8A24D]/20 min-h-[390px] sm:min-h-[430px] lg:min-h-[470px]">
        <div className="absolute inset-0">
          {heroSlides.map((src, i) => <div key={src} className={`absolute inset-0 transition-opacity duration-1000 ${i === heroSlide ? 'opacity-100' : 'opacity-0'}`}><ImageWithFallback src={src} alt="Teslim Cosanostra business and property showcase" className="w-full h-full object-cover object-center" /></div>)}
          <div className="absolute inset-0 bg-gradient-to-r from-[#080807]/75 via-[#080807]/45 to-[#080807]/20" /><div className="absolute inset-0 bg-gradient-to-t from-[#080807]/55 via-transparent to-[#080807]/15" />
        </div>
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-9 sm:py-12 lg:py-14 flex flex-col justify-center min-h-[390px] sm:min-h-[430px] lg:min-h-[470px]">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }} className="max-w-4xl">
            <div className="inline-flex items-center gap-3 border border-[#C8A24D]/45 bg-black/35 backdrop-blur px-3 py-1.5 mb-4 sm:mb-5"><span className="w-2 h-2 rounded-full bg-[#DFBE73]" /><span className="text-[9px] sm:text-xs tracking-[.2em] uppercase text-[#DFBE73]">Strategy · Insight · Transformation</span></div>
            <h1 className="font-display text-[#F8F5EC] leading-[1.02] tracking-tight max-w-3xl mb-5" style={{ fontSize: 'clamp(2.15rem, 5vw, 4.2rem)', textWrap: 'balance' }}>Strategic Advisory, Real Estate & Digital Transformation</h1>
            <div className="flex flex-wrap gap-2.5 mb-5">
              <button onClick={() => onNavigate('consulting')} className="gold-button px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer">Consulting <ArrowRight className="inline w-3.5 h-3.5 ml-1"/></button>
              <button onClick={() => onNavigate('properties')} className="gold-button px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer">Brit Properties <ArrowRight className="inline w-3.5 h-3.5 ml-1"/></button>
              <button onClick={() => onNavigate('highbridge')} className="gold-button px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer">Highbridge <ArrowRight className="inline w-3.5 h-3.5 ml-1"/></button>
              <button onClick={() => onNavigate('insurance')} className="gold-button px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer">Insurance <ArrowRight className="inline w-3.5 h-3.5 ml-1"/></button>
              <button onClick={() => onNavigate('tech')} className="gold-button px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer">Visibyl Tech <ArrowRight className="inline w-3.5 h-3.5 ml-1"/></button>
              <button onClick={() => onNavigate('financing')} className="border border-[#DFBE73]/70 bg-black/45 px-4 py-2.5 text-xs sm:text-sm text-white hover:bg-[#C8A24D] hover:text-black transition-colors cursor-pointer">BNPL & Pay Small Small</button>
            </div>
            <div className="flex items-center gap-2" aria-label="Hero slideshow controls">{heroSlides.map((_,i)=><button key={i} onClick={()=>setHeroSlide(i)} aria-label={`Show slide ${i+1}`} className={`h-1.5 rounded-full transition-all ${i===heroSlide?'w-8 bg-[#DFBE73]':'w-3 bg-white/50'}`}/>)}</div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#10100E]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[['06','Core Business Divisions'],['06','Brit Properties Estates'],['22','Visibyl Industry Sectors'],['02','Flexible Payment Options']].map(([n,label]) => (
            <div key={label} className="flex items-center gap-3 sm:gap-4"><span className="font-display text-3xl sm:text-4xl gold-gradient-text">{n}</span><span className="text-xs sm:text-sm text-[#C8C1B4] leading-snug">{label}</span></div>
          ))}
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-end justify-between gap-5 mb-8">
            <div><p className="text-[10px] sm:text-xs tracking-[.22em] uppercase text-[#DFBE73] mb-3">One strategic desk · Six business divisions</p><h2 className="font-display text-3xl sm:text-5xl text-[#F8F5EC]">Explore Our Businesses</h2><p className="text-sm text-[#BEB8AA] mt-3 max-w-xl">Specialist services and opportunities, connected by one vision for growth.</p></div>
            <button onClick={() => onNavigate('about')} className="hidden sm:inline-flex text-sm text-[#DFBE73] items-center gap-2 hover:text-white whitespace-nowrap cursor-pointer">All businesses <ArrowRight className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-5 snap-x snap-mandatory business-carousel">
            {divisions.map((item) => {
              const Icon = item.icon;
              return <button key={item.no} onClick={() => onNavigate(item.route)} className="group min-w-[265px] sm:min-w-[310px] max-w-[310px] snap-start text-left bg-[#11110F] border border-white/10 hover:border-[#C8A24D]/60 transition-all overflow-hidden cursor-pointer">
                <div className="relative h-44 sm:h-52 overflow-hidden"><ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/><div className="absolute inset-0 bg-gradient-to-t from-[#11110F] to-transparent"/><span className="absolute top-4 left-4 text-xs tracking-widest text-[#DFBE73] bg-black/65 px-3 py-1">{item.no}</span></div>
                <div className="p-5 sm:p-6"><div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-[#DFBE73] mb-3"><Icon className="w-4 h-4"/>{item.eyebrow}</div><h3 className="font-display text-2xl text-white mb-2">{item.title}</h3><p className="text-xs sm:text-sm leading-relaxed text-[#BEB8AA] min-h-[58px]">{item.text}</p><span className="inline-flex items-center gap-2 text-xs font-semibold text-[#DFBE73] mt-5">{item.action}<ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1"/></span></div>
              </button>;
            })}
          </div>
          <div className="flex justify-end mt-1"><span className="text-[10px] tracking-wide text-[#8F887A]">Swipe sideways to explore all divisions →</span></div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#F4F0E7] text-[#171612]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-end justify-between gap-5 mb-8"><div><p className="text-[10px] sm:text-xs tracking-[.22em] uppercase text-[#8D6B27] mb-3">Featured opportunities</p><h2 className="font-display text-3xl sm:text-5xl">Property & Product Catalogue</h2><p className="text-sm text-[#625C50] mt-3">Browse available properties and enquire about a suitable payment plan.</p></div><button onClick={() => onNavigate('properties')} className="hidden sm:inline-flex text-sm text-[#7A5A1E] items-center gap-2 whitespace-nowrap cursor-pointer">View all properties <ArrowRight className="w-4 h-4"/></button></div>
          <div className="flex gap-4 overflow-x-auto pb-5 snap-x snap-mandatory product-carousel">
            {featured.map((prop) => <article key={prop.id} className="min-w-[175px] sm:min-w-[195px] max-w-[195px] snap-start bg-white border border-black/10 shadow-sm">
              <div className="relative h-32 sm:h-36 overflow-hidden"><ImageWithFallback src={prop.imageUrl} alt={prop.name} className="w-full h-full object-cover"/><span className="absolute top-3 left-3 bg-black/75 text-[#E5C878] text-[10px] px-3 py-1">{prop.plotSize}</span></div>
              <div className="p-3.5"><p className="text-[9px] uppercase tracking-wide text-[#756B5A]">{prop.location}</p><h3 className="font-display text-lg sm:text-xl mt-1 leading-tight">{prop.name}</h3><p className="text-sm font-semibold text-[#8D6B27] mt-2">{formatNaira(prop.price)}</p>{prop.monthlyPlanLabel && <p className="text-xs text-[#625C50] mt-1">{prop.monthlyPlanLabel}</p>}<button onClick={() => onSelectProperty(prop.id)} className="mt-3 w-full border border-[#8D6B27]/50 py-2 text-[10px] font-semibold hover:bg-[#171612] hover:text-white transition-colors cursor-pointer">View details & enquire</button></div>
            </article>)}
          </div>
          <p className="text-[10px] tracking-wide text-[#817969] text-right">Swipe sideways to browse properties →</p>
        </div>
      </section>

      <section className="py-16 sm:py-20 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8"><div><p className="text-[10px] sm:text-xs tracking-[.22em] uppercase text-[#DFBE73] mb-3">Digital solutions by Visibyl Technologies</p><h2 className="font-display text-3xl sm:text-5xl text-white">Built for Your Industry</h2><p className="text-sm text-[#BEB8AA] mt-3">Websites, portals and business automation for 22 sectors.</p></div><button onClick={() => onNavigate('tech')} className="self-start gold-button px-5 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">Explore all sectors <ArrowRight className="w-4 h-4"/></button></div>
          <div className="flex gap-3 overflow-x-auto pb-4 sector-carousel">{VISIBYL_SECTORS.map((sector,i)=><button key={sector} onClick={() => onNavigate('tech')} className="shrink-0 flex items-center gap-3 border border-white/10 bg-[#11110F] px-4 py-3 text-xs sm:text-sm text-[#E8E1D4] hover:border-[#C8A24D]/60 hover:text-[#DFBE73] transition-colors cursor-pointer"><span className="text-[10px] text-[#DFBE73]">{String(i+1).padStart(2,'0')}</span>{sector}<ArrowRight className="w-3.5 h-3.5"/></button>)}</div>
          <p className="text-[10px] tracking-wide text-[#8F887A] text-right">Swipe sideways to explore industry categories →</p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-gradient-to-br from-[#F4F0E7] to-[#DDD2B7] text-[#171612]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-[10px] sm:text-xs tracking-[.22em] uppercase text-[#8D6B27] mb-3">Flexible payment pathways</p><h2 className="font-display text-3xl sm:text-5xl max-w-2xl mb-4">{financingNotice.headline}</h2><p className="text-sm sm:text-base text-[#625C50] max-w-2xl leading-relaxed mb-9">{financingNotice.body}</p>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white/80 border border-black/10 p-7 sm:p-9"><p className="text-[10px] uppercase tracking-widest text-[#8D6B27] mb-3">Credit provider approval</p><h3 className="font-display text-3xl mb-3">Buy Now Pay Later</h3><p className="text-sm text-[#625C50] leading-relaxed mb-6">Apply for financing on eligible purchases. Approval, repayment terms and funding are subject to the relevant provider's review.</p><button onClick={() => onNavigate('financing')} className="bg-[#171612] text-white px-5 py-3 text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#8D6B27] cursor-pointer">Explore BNPL <ArrowRight className="w-4 h-4"/></button></div>
            <div className="bg-[#171612] text-white border border-[#C8A24D]/30 p-7 sm:p-9"><p className="text-[10px] uppercase tracking-widest text-[#DFBE73] mb-3">Flexible installment plan</p><h3 className="font-display text-3xl mb-3">Pay Small Small</h3><p className="text-sm text-[#C8C1B4] leading-relaxed mb-6">Choose a deposit and daily, weekly or monthly installments. Track your schedule, verified payments, receipts and outstanding balance in your account.</p><button onClick={() => onNavigate('financing')} className="gold-button px-5 py-3 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">Configure installments <ArrowRight className="w-4 h-4"/></button></div>
          </div>
        </div>
      </section>
      <section className="py-14 sm:py-16 text-center px-5"><p className="text-[10px] tracking-[.24em] uppercase text-[#DFBE73] mb-3">Ready to move forward?</p><h2 className="font-display text-3xl sm:text-4xl text-white mb-5">Let's turn your next move into a strategy.</h2><button onClick={() => onNavigate('contact')} className="gold-button px-7 py-3.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">Speak with a consultant <ArrowRight className="w-4 h-4"/></button></section>
    </div>
  );
}
