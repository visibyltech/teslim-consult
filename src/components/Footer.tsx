import { BrandMark } from './BrandMark';
import type { RouteView } from '../types/domain';

interface FooterProps {
  onNavigate: (route: RouteView) => void;
  isAdmin: boolean;
}

export function Footer({ onNavigate, isAdmin }: FooterProps) {
  return (
    <footer className="bg-[#050505] border-t border-[#C8A24D]/20 text-[#BEB8AA]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4"><div className="w-36 aspect-square bg-black overflow-hidden border border-[#C8A24D]/20"><BrandMark variant="full" className="w-full h-full"/></div><p className="text-xs leading-relaxed max-w-xs">Strategy. Insight. Transformation. Executive advisory, real estate, investment, insurance protection, and business automation.</p></div>
          <div><h3 className="font-sans text-xs font-semibold text-[#DFBE73] tracking-wider mb-4">Business Divisions</h3><ul className="space-y-2.5 text-sm"><li><button onClick={() => onNavigate('consulting')} className="hover:text-white cursor-pointer">Business Consulting</button></li><li><button onClick={() => onNavigate('properties')} className="hover:text-white cursor-pointer">Brit Properties</button></li><li><button onClick={() => onNavigate('highbridge')} className="hover:text-white cursor-pointer">Highbridge Group</button></li><li><button onClick={() => onNavigate('insurance')} className="hover:text-white cursor-pointer">Heirs Insurance</button></li><li><button onClick={() => onNavigate('tech')} className="hover:text-white cursor-pointer">Visibyl Technologies</button></li></ul></div>
          <div><h3 className="font-sans text-xs font-semibold text-[#DFBE73] tracking-wider mb-4">Client Access</h3><ul className="space-y-2.5 text-sm"><li><button onClick={() => onNavigate('about')} className="hover:text-white cursor-pointer">About the Firm</button></li><li><button onClick={() => onNavigate('financing')} className="hover:text-white cursor-pointer">BNPL & Pay Small Small</button></li><li><button onClick={() => onNavigate('portal')} className="hover:text-white cursor-pointer">Customer Dashboard</button></li><li><button onClick={() => onNavigate('contact')} className="hover:text-white cursor-pointer">Contact & Enquiries</button></li>{isAdmin && <li><button onClick={() => onNavigate('admin')} className="text-[#DFBE73] hover:text-white cursor-pointer">Admin Console</button></li>}</ul></div>
          <div className="space-y-3 text-sm"><h3 className="font-sans text-xs font-semibold text-[#DFBE73] tracking-wider mb-4">Contact Us</h3><p><a className="hover:text-white underline underline-offset-4" href="mailto:cosanostra.teslimbabalola@gmail.com">cosanostra.teslimbabalola@gmail.com</a></p><p><a className="hover:text-white underline underline-offset-4" href="tel:+2349066260723">09066260723</a></p><p><a className="hover:text-white underline underline-offset-4" href="https://wa.me/2349066260723" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></p><p className="text-white pt-2">Lagos · Abuja · Ibadan · Nationwide</p><p className="text-xs leading-relaxed">Consultations, site inspections, and investor briefings are scheduled by appointment.</p><p className="text-[10px] leading-relaxed pt-2 text-[#BEB8AA]/75">Investment figures are advertised projections only, not guaranteed returns. BNPL is subject to independent credit provider approval.</p></div>
        </div>
        <div className="h-px gold-hairline my-9"/>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#BEB8AA]/80"><p>© {new Date().getFullYear()} Teslim Cosanostra Consult. All rights reserved.</p><p className="tracking-[.18em]">STRATEGY. INSIGHT. TRANSFORMATION.</p></div>
        <div className="border-t border-white/10 mt-5 pt-4 text-center text-[11px] text-[#8F887A]">Website & digital solutions by <a href="https://visibyltechnologies.biz" target="_blank" rel="noopener noreferrer" className="text-[#DFBE73] hover:text-white underline underline-offset-4">Visibyl Technologies</a></div>
      </div>
    </footer>
  );
}