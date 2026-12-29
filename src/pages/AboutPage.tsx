import { ArrowRight } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { DEFAULT_CMS_BLOCKS, MEDIA } from '../data/catalog';
import type { CmsBlock, RouteView } from '../types/domain';

interface AboutPageProps {
  cmsBlocks: Record<string, CmsBlock>;
  onNavigate: (route: RouteView) => void;
}

export function AboutPage({ cmsBlocks, onNavigate }: AboutPageProps) {
  const about = cmsBlocks.about || DEFAULT_CMS_BLOCKS.about;

  return (
    <div className="bg-[#070707] min-h-screen">
      <section className="border-b border-white/10 py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.24em] text-[#DFBE73] uppercase mb-4">
              About Teslim Cosanostra Consult
            </p>
            <h1 className="font-display text-4xl sm:text-6xl text-[#F6F4EE] leading-[1.08] mb-6" style={{ textWrap: 'balance' }}>
              {about.headline}
            </h1>
            <p className="text-base text-[#D1CBC0] leading-relaxed max-w-2xl mb-5">
              My work sits at the intersection of infrastructure, property development, innovation, human behaviour and asset protection—where real estate promotes acquisitions, technology improves operations, psychology enhances decision-making and customer engagement, and business strategy drives measurable commercial results. I also help people protect the assets they acquire and maintain peace of mind against future events through insurance.
            </p>
            <p className="text-sm text-[#BEB8AA] leading-relaxed max-w-2xl mb-8">
              Across industries, I have contributed to projects involving investment attraction, business ecosystem development, digital transformation, technology implementation, strategic partnerships, customer acquisition, asset protection and enterprise sales. My approach combines market research, operational strategy, digital systems and relationship-driven business development to solve practical problems.
            </p>
            <p className="text-xs tracking-[0.18em] uppercase text-[#DFBE73] mb-3">Professional Headline</p>
            <p className="text-sm text-[#F6F4EE] leading-relaxed max-w-2xl mb-8">Real Estate Development Strategist | Technology & Digital Transformation Consultant | Business Development Executive | Applied Psychology for Sales, Leadership & Customer Experience | Insurance Advisory</p>
            <button
              onClick={() => onNavigate('contact')}
              className="gold-button px-7 py-3 text-sm font-semibold rounded-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{about.ctaLabel || 'Speak With an Advisor'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-5">
            <div className="bg-black border border-[#C8A24D]/35 p-4 max-w-sm lg:ml-auto">
              <div className="aspect-[1.28/1] w-full overflow-hidden">
                <BrandMark variant="full" className="w-full h-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#F6F4EE] text-[#111111]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs tracking-[0.2em] font-semibold text-[#8E6D28] uppercase mb-3">
            Our Philosophy
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-6 border-t border-black/10 pt-10">
            {[
              {
                num: '01',
                title: 'Strategy',
                text: 'Every engagement begins with structured feasibility, capital discipline, and clear commercial positioning before a single naira is deployed.',
              },
              {
                num: '02',
                title: 'Insight',
                text: 'We pair market intelligence with applied behavioral psychology so leaders, sales teams, and buyers make sharper decisions under real-world pressure.',
              },
              {
                num: '03',
                title: 'Transformation',
                text: 'Through titled real estate, insured downside protection, and Visibyl automation, advisory moves smoothly from presentation deck into durable execution.',
              },
            ].map((pillar) => (
              <div key={pillar.num}>
                <span className="font-mono text-xs text-[#8E6D28]">{pillar.num}</span>
                <h2 className="font-display text-3xl text-[#0A0A0A] mt-2 mb-3">{pillar.title}</h2>
                <p className="text-sm text-[#4A463E] leading-relaxed">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="aspect-[16/10] overflow-hidden border border-white/10">
            <ImageWithFallback
              src={MEDIA.highbridgeTwinGate}
              alt="Commercial and mixed-use development"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-5">
            <p className="text-xs text-[#C8A24D] tracking-[0.2em] uppercase">
              Governance & Client Disclosures
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#F6F4EE]">
              Transparent Pricing, Verified Ledgers, Honest Disclosures.
            </h2>
            <p className="text-sm text-[#BEB8AA] leading-relaxed">
              We strictly separate advertised projections from guaranteed outcomes. Highbridge Buy2Flip return figures are clearly disclosed as illustrative projections carrying real estate and execution risk. BNPL financing undergoes independent provider approval, and Pay Small Small payments are only marked verified once confirmed via server-verified Paystack or Flutterwave transactions.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => onNavigate('highbridge')}
                className="text-sm text-[#DFBE73] border-b border-[#C8A24D]/60 pb-0.5 cursor-pointer"
              >
                Review Investment Disclosures
              </button>
              <button
                onClick={() => onNavigate('financing')}
                className="text-sm text-[#F6F4EE] border-b border-white/30 pb-0.5 cursor-pointer"
              >
                Explore Payment Options
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
