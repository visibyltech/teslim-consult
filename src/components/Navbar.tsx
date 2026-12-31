import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { RouteView, UserProfile } from '../types/domain';

interface NavbarProps {
  route: RouteView;
  onNavigate: (route: RouteView) => void;
  user: UserProfile | null;
  isAdmin: boolean;
  onOpenAuth: () => void;
}

const PRIMARY_LINKS: { label: string; route: RouteView }[] = [
  { label: 'Consulting', route: 'consulting' },
  { label: 'Properties', route: 'properties' },
  { label: 'Highbridge', route: 'highbridge' },
  { label: 'Insurance', route: 'insurance' },
  { label: 'Tech', route: 'tech' },
  { label: 'Leisure', route: 'leisure' },
];

const MOBILE_ALL_LINKS: { label: string; route: RouteView }[] = [
  { label: 'Home', route: 'home' },
  { label: 'About', route: 'about' },
  { label: 'Business Consulting', route: 'consulting' },
  { label: 'Brit Properties', route: 'properties' },
  { label: 'Highbridge Group', route: 'highbridge' },
  { label: 'Heirs Insurance', route: 'insurance' },
  { label: 'Visibyl Technologies', route: 'tech' },
  { label: 'Cosanostra Leisure', route: 'leisure' },
  { label: 'BNPL & Pay Small Small', route: 'financing' },
  { label: 'Contact', route: 'contact' },
];

export function Navbar({ route, onNavigate, user, isAdmin, onOpenAuth }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  function go(target: RouteView) {
    setMobileOpen(false);
    onNavigate(target);
  }

  return (
    <header className="sticky top-0 z-40 bg-[#070707]/95 backdrop-blur-md border-b border-[#C8A24D]/18">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Official logo + single-line wordmark */}
        <button
          onClick={() => go('home')}
          className="text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A24D] cursor-pointer"
          aria-label="Go to Teslim Cosanostra Consult homepage"
        >
          <BrandMark variant="compact" />
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {PRIMARY_LINKS.map((link) => {
            const active = route === link.route;
            return (
              <button
                key={link.route}
                onClick={() => go(link.route)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#DFBE73] border-b border-[#C8A24D]'
                    : 'text-[#BEB8AA] hover:text-[#F6F4EE]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => (user ? go(isAdmin && route === 'portal' ? 'admin' : 'portal') : onOpenAuth())}
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold gold-button rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? (isAdmin ? 'Portal & Admin' : 'Client Portal') : 'Client Portal'}
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 text-[#F6F4EE] hover:text-[#DFBE73] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0A0A0A] border-b border-[#C8A24D]/25 px-5 py-5 space-y-1">
          {MOBILE_ALL_LINKS.map((link) => (
            <button
              key={link.route}
              onClick={() => go(link.route)}
              className={`block w-full text-left py-2.5 px-2 text-sm border-b border-white/5 cursor-pointer ${
                route === link.route ? 'text-[#DFBE73]' : 'text-[#F6F4EE]'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-4 flex flex-col gap-2.5">
            {user ? (
              <>
                <button
                  onClick={() => go('portal')}
                  className="w-full py-2.5 gold-button text-sm font-semibold rounded-sm cursor-pointer"
                >
                  Client Portal
                </button>
                {isAdmin && (
                  <button
                    onClick={() => go('admin')}
                    className="w-full py-2.5 border border-[#C8A24D]/40 text-[#DFBE73] text-sm font-medium cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
              </>
            ) : (
              <button
                onClick={() => { setMobileOpen(false); onOpenAuth(); }}
                className="w-full py-2.5 gold-button text-sm font-semibold rounded-sm cursor-pointer"
              >
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
