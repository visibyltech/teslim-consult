import type {
  PropertyItem,
  InvestmentOffering,
  InsurancePlan,
  TechPackage,
  CmsBlock,
} from '../types/domain';

export const BRAND_LOGO_PATH = '/assets/aistudio/IMG-20261229-WA0034_8c525ee6.jpg';

export const MEDIA = {
  heroExecutive: '/src/assets/images/hero_lagos_executive_1798576506669.jpg',
  imoleGardens: '/src/assets/images/estate_imole_gardens_1798576507853.jpg',
  oliveCity: '/src/assets/images/estate_olive_city_1798576508144.jpg',
  highbridgeTwinGate: '/src/assets/images/highbridge_twingate_1798576507873.jpg',
  heirsProtection: '/src/assets/images/heirs_protection_1798576508654.jpg',
  visibylStudio: '/src/assets/images/visibyl_tech_studio_1798576508555.jpg',
} as const;

export const CONSULTING_DISCIPLINES = [
  {
    index: '01',
    title: 'Real Estate Development Strategy',
    summary:
      'Feasibility structuring, land acquisition advisory, estate positioning, commercial zoning insight, and investor-ready development roadmaps across key Nigerian growth corridors.',
    outcomes: ['Land & title due diligence', 'Absorption & pricing models', 'Developer go-to-market plans'],
  },
  {
    index: '02',
    title: 'Technology & Digital Transformation',
    summary:
      'End-to-end digital architecture combining custom web platforms, CRM pipelines, payment automation, and operational dashboards tailored for growing enterprises.',
    outcomes: ['Workflow & CRM digitization', 'Automated billing & portals', 'Executive data visibility'],
  },
  {
    index: '03',
    title: 'Business Development',
    summary:
      'Structured partnership origination, channel expansion, B2B market entry, and strategic alliance frameworks designed to unlock durable revenue lines.',
    outcomes: ['Strategic partner mapping', 'New market expansion plans', 'Commercial contract structuring'],
  },
  {
    index: '04',
    title: 'Enterprise Sales',
    summary:
      'High-ticket sales system design, pipeline governance, territory execution, and executive closing playbooks for real estate, insurance, and technology teams.',
    outcomes: ['High-value deal architecture', 'Sales team KPI scorecards', 'Conversion funnel audits'],
  },
  {
    index: '05',
    title: 'Applied Psychology for Sales and Leadership',
    summary:
      'Behavioral decision science applied to executive influence, negotiation dynamics, trust-building, customer retention, and high-performance team culture.',
    outcomes: ['Executive leadership coaching', 'Negotiation & persuasion clinics', 'Decision-bias mitigation'],
  },
  {
    index: '06',
    title: 'Insurance Advisory',
    summary:
      'Independent needs analysis matching individuals, families, and enterprises with structured medical, life, motor, and savings-linked protection through Heirs Insurance.',
    outcomes: ['Family & medical cover structuring', 'Fleet & asset policy selection', 'Claims guidance & review'],
  },
  {
    index: '07',
    title: 'Asset Protection',
    summary:
      'Holistic wealth preservation planning combining titled real estate, insured downside coverage, diversified development exposure, and prudent risk disclosures.',
    outcomes: ['Portfolio risk balancing', 'Documentation & continuity review', 'Multi-generational planning'],
  },
];

export const BRIT_PROPERTIES: PropertyItem[] = [
  {
    id: 'imole-gardens-sagamu',
    name: 'Imole Gardens',
    location: 'Sagamu, Ogun State',
    state: 'Ogun',
    plotSize: '400sqm',
    price: 5_000_000,
    titleDoc: 'Survey & Deed of Assignment (subject to verification)',
    status: 'Available',
    summary:
      'Strategically positioned along the Sagamu industrial and residential corridor, offering dry, accessible 400sqm residential plots designed for capital appreciation and timely development.',
    highlights: ['Perimeter fencing & gated security', 'Good access road network', '400sqm standard plot'],
    imageUrl: MEDIA.imoleGardens,
    gallery: [MEDIA.imoleGardens, MEDIA.oliveCity, MEDIA.heroExecutive],
  },
  {
    id: 'britwood-park-ogbaku',
    name: 'Britwood Park',
    location: 'Ogbaku, Imo State',
    state: 'Imo',
    plotSize: '400sqm',
    price: 5_000_000,
    titleDoc: 'Registered Survey & Allocation Package',
    status: 'Available',
    summary:
      'A serene residential enclave in Ogbaku built for families and diaspora buyers seeking structured estate living with dependable infrastructure planning.',
    highlights: ['Estate gatehouse & drainage plan', 'Proximity to Owerri hub', '400sqm standard plot'],
    imageUrl: MEDIA.oliveCity,
    gallery: [MEDIA.oliveCity, MEDIA.imoleGardens, MEDIA.heirsProtection],
  },
  {
    id: 'olive-city-phase-2-abuja',
    name: 'Olive City Phase 2',
    location: 'Abuja, FCT',
    state: 'Abuja',
    plotSize: '400sqm',
    price: 7_000_000,
    titleDoc: 'Estate Allocation & Verification File',
    status: 'Limited Plots',
    summary:
      'Flagship Federal Capital Territory residential offering combining modern urban planning, tranquil streetscapes, and strong long-term residential demand.',
    highlights: ['Prime Abuja growth axis', 'Modern architectural guidelines', '400sqm standard plot'],
    imageUrl: MEDIA.heroExecutive,
    gallery: [MEDIA.heroExecutive, MEDIA.oliveCity, MEDIA.imoleGardens],
  },
  {
    id: 'palm-spring-estate-rivers',
    name: 'Palm Spring Estate',
    location: 'Rivers State',
    state: 'Rivers',
    plotSize: '400sqm',
    price: 2_000_000,
    titleDoc: 'Registered Survey & Deed of Assignment',
    status: 'Available',
    summary:
      'Accessible entry-level land ownership in Rivers State suited to first-time investors and strategic land banking portfolios seeking 400sqm dry plots.',
    highlights: ['Accessible ₦2M entry pricing', 'Planned residential layout', '400sqm standard plot'],
    imageUrl: MEDIA.imoleGardens,
    gallery: [MEDIA.imoleGardens, MEDIA.heirsProtection, MEDIA.oliveCity],
  },
  {
    id: 'bethel-homes-phase-2-lagos',
    name: 'Bethel Homes Phase 2',
    location: 'Ode-Omi, Lagos State',
    state: 'Lagos',
    plotSize: '400sqm',
    price: 1_200_000,
    monthlyPlan: 30_000,
    monthlyPlanLabel: '₦30K monthly advertised plan',
    titleDoc: 'Survey & Estate Contract of Sale',
    status: 'Available',
    summary:
      'Positioned along Lagos’ coastal expansion belt in Ode-Omi with a structured ₦30,000 monthly advertised payment plan that makes 400sqm Lagos land ownership approachable.',
    highlights: ['₦30K monthly advertised plan', 'Coastal Lagos expansion axis', '400sqm standard plot'],
    imageUrl: MEDIA.heirsProtection,
    gallery: [MEDIA.heirsProtection, MEDIA.imoleGardens, MEDIA.oliveCity],
  },
  {
    id: 'adun-estate-moniya-ibadan',
    name: 'Adun Estate',
    location: 'Moniya, Ibadan, Oyo State',
    state: 'Oyo',
    plotSize: '400sqm',
    price: 2_000_000,
    monthlyPlan: 40_000,
    monthlyPlanLabel: '₦40K monthly advertised plan',
    titleDoc: 'Survey & Deed of Assignment',
    status: 'Available',
    summary:
      'Located near the fast-developing Moniya rail and dry-port corridor in Ibadan, available at ₦2M outright or via the ₦40,000 monthly advertised installment plan.',
    highlights: ['₦40K monthly advertised plan', 'Near Moniya infrastructure hub', '400sqm standard plot'],
    imageUrl: MEDIA.oliveCity,
    gallery: [MEDIA.oliveCity, MEDIA.imoleGardens, MEDIA.highbridgeTwinGate],
  },
];

export const HIGHBRIDGE_OFFERINGS: InvestmentOffering[] = [
  {
    id: 'twin-gate-centre',
    name: 'Twin Gate Centre',
    category: 'Commercial',
    minimumAmount: 1_000_000,
    advertisedReturnNote: 'Commercial real estate equity/unit allocation — pricing by suite & floor.',
    locationNote: 'Prime Commercial Corridor',
    summary:
      'Purpose-built commercial hub featuring executive office suites, retail showrooms, and enterprise tenant amenities designed for businesses and commercial property investors.',
    highlights: ['Grade-A commercial frontage', 'Structured leasing potential', 'Private investor briefing available'],
    status: 'Open',
    imageUrl: MEDIA.highbridgeTwinGate,
  },
  {
    id: 'highbridge-buy2flip',
    name: 'Buy2Flip Real Estate Co-Investment',
    category: 'Buy2Flip',
    minimumAmount: 250_000,
    advertisedReturnNote: 'Advertised target returns: 25% (6 mo), 50% (12 mo), 75% (18 mo). 5% commission applies. Returns are NOT guaranteed.',
    locationNote: 'Ibadan min. ₦250K · Lagos & other locations min. ₦1M',
    summary:
      'Asset-backed short-to-medium tenure real estate development co-investment program. All stated return figures reflect advertised projections only, carry market and execution risk, and are not guaranteed.',
    highlights: ['Ibadan entry from ₦250,000', 'Lagos & other cities from ₦1,000,000', '6, 12 & 18-month advertised tiers'],
    status: 'Open',
    imageUrl: MEDIA.heroExecutive,
  },
  {
    id: 'iseyin-hills-resorts',
    name: 'Iseyin Hills & Resorts',
    category: 'Mixed-Use Resort',
    minimumAmount: 1_000_000,
    advertisedReturnNote: 'Hospitality & mixed-use development participation — custom prospectus upon request.',
    locationNote: 'Iseyin, Oyo State',
    summary:
      'An expansive mixed-use destination integrating serene hillside hospitality, recreational spaces, vacation plots, and long-horizon eco-luxury living in Oyo State.',
    highlights: ['Hillside leisure & hospitality masterplan', 'Mixed-use commercial & residential zones', 'Guided inspection available'],
    status: 'By Request',
    imageUrl: MEDIA.highbridgeTwinGate,
  },
];

export const BUY2FLIP_TIERS = [
  { tenureMonths: 6, advertisedRate: 25, label: '6 Months · 25% advertised' },
  { tenureMonths: 12, advertisedRate: 50, label: '12 Months · 50% advertised' },
  { tenureMonths: 18, advertisedRate: 75, label: '18 Months · 75% advertised' },
] as const;

export const HEIRS_PLANS: InsurancePlan[] = [
  {
    id: 'myheirs',
    name: 'MyHeirs',
    monthlyPrice: 5_000,
    coverSummary: '₦5,000 monthly advertised contribution',
    description:
      'Flexible personal financial protection and goal-oriented life assurance crafted for professionals and families building disciplined long-term security.',
    benefits: ['Accessible ₦5,000 monthly entry', 'Structured beneficiary nomination', 'Digital onboarding & policy support'],
    status: 'Active',
    imageUrl: MEDIA.heirsProtection,
  },
  {
    id: 'heirs-surgery-care',
    name: 'Heirs Surgery Care',
    monthlyPrice: 0,
    coverSummary: 'Up to ₦50M advertised medical cover',
    description:
      'Specialized surgical and critical medical protection providing up to ₦50,000,000 in advertised annual cover depending on selected tier and underwriting assessment.',
    benefits: ['Up to ₦50M advertised medical cover', 'Broad hospital network access', 'Pre-authorization claims support'],
    status: 'Active',
    imageUrl: MEDIA.heirsProtection,
  },
  {
    id: 'heirs-triple-pay',
    name: 'Heirs Triple Pay',
    monthlyPrice: 5_000,
    coverSummary: '₦5,000 monthly advertised plan',
    description:
      'Multi-milestone savings and protection plan structured to deliver periodic payouts across agreed policy intervals alongside life cover benefits.',
    benefits: ['₦5,000 monthly advertised entry', 'Staged payout milestones', 'Built-in protection component'],
    status: 'Active',
    imageUrl: MEDIA.oliveCity,
  },
  {
    id: 'comprehensive-motor',
    name: 'Comprehensive Motor Insurance',
    monthlyPrice: 0,
    coverSummary: 'Custom quote based on vehicle value',
    description:
      'Robust vehicle protection covering accidental damage, theft, fire, and third-party liabilities for private cars, executive fleets, and commercial vehicles.',
    benefits: ['Accident, theft & fire cover', 'Third-party liability protection', 'Prompt inspection & claims advisory'],
    status: 'Custom Quote',
    imageUrl: MEDIA.heroExecutive,
  },
];

export const VISIBYL_PACKAGES: TechPackage[] = [
  {
    id: 'visibyl-growth-300k',
    name: 'Digital Presence & Lead Engine',
    price: 300_000,
    timeline: '2–3 weeks delivery',
    summary:
      'High-converting corporate website, mobile-first service catalogue, enquiry automation, and analytics setup for businesses moving beyond informal social selling.',
    deliverables: [
      'Custom responsive multi-page website',
      'Lead capture & WhatsApp/email routing',
      'Search indexing & performance setup',
      '30 days post-launch technical support',
    ],
  },
  {
    id: 'visibyl-enterprise-500k',
    name: 'Full Business Automation Suite',
    price: 500_000,
    timeline: '4–6 weeks delivery',
    summary:
      'Complete web platform paired with payment integration, customer portal, invoicing/receipt automation, inventory or booking workflows, and staff dashboards.',
    deliverables: [
      'Custom website + client/admin dashboard',
      'Paystack & Flutterwave payment integration',
      'Automated quotes, orders & digital receipts',
      'Staff onboarding & 60 days priority support',
    ],
  },
];

export const VISIBYL_SECTORS = [
  'Schools & Academies',
  'Real Estate & Property',
  'Electronics & Appliances',
  'Solar & Renewable Energy',
  'Manufacturing & Processing',
  'Logistics & Haulage',
  'Hotels & Hospitality',
  'Construction & Engineering',
  'Insurance & Brokerage',
  'Foodstuff & Agro-Trade',
  'Professional Services',
  'Healthcare & Clinics',
  'Pharmacies & Wellness',
  'Fashion & Apparel Retail',
  'Automotive & Car Dealerships',
  'Restaurants & Catering',
  'Events & Entertainment',
  'Oil, Gas & Haulage Distribution',
  'Building Materials & Hardware',
  'Microfinance & Cooperatives',
  'Recruitment & HR Agencies',
  'Beauty, Spa & Grooming',
];

export const DEFAULT_CMS_BLOCKS: Record<string, CmsBlock> = {
  hero: {
    slug: 'hero',
    headline: 'Strategic Advisory, Real Estate & Digital Transformation Built for Enduring Value.',
    body: 'Teslim Cosanostra Consult unites executive consulting, Brit Properties real estate, Highbridge Group developments, Heirs Insurance protection, and Visibyl Technologies automation under one disciplined roof—with flexible BNPL and Pay Small Small pathways.',
    ctaLabel: 'Explore Opportunities',
  },
  about: {
    slug: 'about',
    headline: 'One Firm. Five Pillars. Disciplined Execution.',
    body: 'Founded on the principle that clarity precedes capital, Teslim Cosanostra Consult advises individuals, executives, and enterprises across Nigeria and the diaspora. By uniting behavioral insight, vetted asset opportunities, institutional protection, and modern business automation, we help clients turn ambition into structured, measurable outcomes.',
    ctaLabel: 'Speak With an Advisor',
  },
  financing_notice: {
    slug: 'financing_notice',
    headline: 'Two Separate Pathways: BNPL & Pay Small Small',
    body: 'Buy Now Pay Later (BNPL) requires a formal financing application and independent credit provider approval before disbursement. Pay Small Small enables configurable deposits and daily, weekly, or monthly installments tracked directly in your ledger with verified receipts.',
    ctaLabel: 'Start Financing Application',
  },
};

export const BNPL_PROVIDERS = [
  'Credit Partner Review (Standard)',
  'Partner Microfinance Facility',
  'Asset-Backed Vendor Finance',
] as const;

export const RISK_DISCLOSURE_TEXT =
  'I acknowledge that all advertised Buy2Flip and development return figures (including 25% for 6 months, 50% for 12 months, and 75% for 18 months, less applicable 5% commission) are illustrative projections and are NOT guaranteed returns. Real estate and co-investment activities carry capital, liquidity, regulatory, and market timing risks. Past project performance does not guarantee future results.';
