import { BrandMark } from './BrandMark';
import type { RouteView } from '../types/domain';

interface FooterProps {
  onNavigate: (route: RouteView) => void;
  isAdmin: boolean;
}

export function Footer({ onNavigate, isAdmin }: FooterProps) {
  return (
    <footer className="bg-[#050505] border-t border-[#C8A24D]/20 text-[#BEB8AA]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-4">
            <div className="w-44 aspect-[1.28/1] bg-black overflow-hidden border border-[#C8A24D]/20">
              <BrandMark variant="full" className="w-full h-full" />
            </div>
            <p className="text-xs leading-relaxed text-[#BEB8AA] max-w-xs">
              Strategy. Insight. Transformation. Executive advisory, real estate, development investments, insurance protection, and business automation.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold text-[#DFBE73] tracking-wider mb-4">
              Business Divisions
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => onNavigate('consulting')} className="hover:text-[#F6F4EE] cursor-pointer">Business Consulting</button></li>
              <li><button onClick={() => onNavigate('properties')} className="hover:text-[#F6F4EE] cursor-pointer">Brit Properties</button></li>
              <li><button onClick={() => onNavigate('highbridge')} className="hover:text-[#F6F4EE] cursor-pointer">Highbridge Group</button></li>
              <li><button onClick={() => onNavigate('insurance')} className="hover:text-[#F6F4EE] cursor-pointer">Heirs Insurance</button></li>
              <li><button onClick={() => onNavigate('tech')} className="hover:text-[#F6F4EE] cursor-pointer">Visibyl Technologies</button></li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold text-[#DFBE73] tracking-wider mb-4">
              Client Access
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => onNavigate('about')} className="hover:text-[#F6F4EE] cursor-pointer">About the Firm</button></li>
              <li><button onClick={() => onNavigate('financing')} className="hover:text-[#F6F4EE] cursor-pointer">BNPL & Pay Small Small</button></li>
              <li><button onClick={() => onNavigate('portal')} className="hover:text-[#F6F4EE] cursor-pointer">Customer Dashboard</button></li>
              <li><button onClick={() => onNavigate('contact')} className="hover:text-[#F6F4EE] cursor-pointer">Contact & Enquiries</button></li>
              {isAdmin && (
                <li><button onClick={() => onNavigate('admin')} className="text-[#DFBE73] hover:text-[#F6F4EE] cursor-pointer">Admin Console</button></li>
              )}
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="font-sans text-xs font-semibold text-[#DFBE73] tracking-wider mb-4">
              Advisory Desk
            </h3>
            <p className="text-[#F6F4EE]">Lagos · Abuja · Ibadan · Nationwide</p>
            <p className="text-xs leading-relaxed">
              Consultations, site inspections, and investor briefings are scheduled by appointment.
            </p>
            <p className="text-xs text-[#BEB8AA]/80 pt-2 leading-relaxed">
              Risk Notice: Real estate development and Buy2Flip figures represent advertised projections only and are not guaranteed returns. BNPL facilities are subject to independent credit provider approval.
            </p>
          </div>
        </div>

        <div className="h-px gold-hairline my-10" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#BEB8AA]/80">
          <p>© {new Date().getFullYear()} Teslim Cosanostra Consult. All rights reserved.</p>
          <p>STRATEGY. INSIGHT. TRANSFORMATION.</p>
        </div>
      </div>
    </footer>
  );
}
