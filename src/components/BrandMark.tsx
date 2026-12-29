import { BRAND_LOGO_PATH } from '../data/catalog';

interface BrandMarkProps {
  variant?: 'compact' | 'full' | 'emblem';
  className?: string;
}

/**
 * Displays the official attached Teslim Cosanostra Consult gold-and-black logo
 * verbatim without redesigning it. Uses object-top framing on pure black so the
 * crest, wordmark, and "STRATEGY. INSIGHT. TRANSFORMATION." tagline remain crisp.
 */
export function BrandMark({ variant = 'compact', className = '' }: BrandMarkProps) {
  if (variant === 'full') {
    return (
      <div className={`bg-black overflow-hidden ${className}`}>
        <img
          src={BRAND_LOGO_PATH}
          alt="Teslim Cosanostra Consult — Strategy. Insight. Transformation."
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[50%_12%]"
          style={{ clipPath: 'inset(0 0 3.5% 0)' }}
        />
      </div>
    );
  }

  if (variant === 'emblem') {
    return (
      <div className={`bg-black overflow-hidden ${className}`}>
        <img
          src={BRAND_LOGO_PATH}
          alt="Teslim Cosanostra Consult Emblem"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[50%_20%]"
          style={{ clipPath: 'inset(0 12% 24% 12%)' }}
        />
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <span className="block w-10 h-10 bg-black overflow-hidden rounded-sm border border-[#C8A24D]/35 shrink-0">
        <img
          src={BRAND_LOGO_PATH}
          alt="Teslim Cosanostra Consult"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[50%_14%] scale-125"
        />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight text-[#F6F4EE] whitespace-nowrap shrink-0">
        Teslim Cosanostra
      </span>
    </span>
  );
}
