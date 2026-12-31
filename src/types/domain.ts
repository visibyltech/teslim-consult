export type RouteView =
  | 'home'
  | 'about'
  | 'consulting'
  | 'properties'
  | 'highbridge'
  | 'insurance'
  | 'tech'
  | 'leisure'
  | 'financing'
  | 'contact'
  | 'portal'
  | 'admin';

export type PaymentOption = 'outright' | 'bnpl' | 'pay_small_small';
export type PaymentGateway = 'paystack' | 'flutterwave';
export type InstallmentFrequency = 'daily' | 'weekly' | 'monthly';

export interface PropertyItem {
  id: string;
  name: string;
  location: string;
  state: string;
  plotSize: string;
  price: number;
  monthlyPlan?: number;
  monthlyPlanLabel?: string;
  titleDoc: string;
  status: 'Available' | 'Limited Plots' | 'Sold Out';
  summary: string;
  highlights: string[];
  imageUrl: string;
  gallery: string[];
}

export interface InvestmentOffering {
  id: string;
  name: string;
  category: 'Commercial' | 'Buy2Flip' | 'Mixed-Use Resort';
  minimumAmount: number;
  advertisedReturnNote: string;
  locationNote: string;
  summary: string;
  highlights: string[];
  status: 'Open' | 'By Request' | 'Closed';
  imageUrl: string;
}

export interface InsurancePlan {
  id: string;
  name: string;
  monthlyPrice: number;
  coverSummary: string;
  description: string;
  benefits: string[];
  status: 'Active' | 'Custom Quote';
  imageUrl: string;
}

export interface TechPackage {
  id: string;
  name: string;
  price: number;
  timeline: string;
  summary: string;
  deliverables: string[];
}

export interface CmsBlock {
  slug: string;
  headline: string;
  body: string;
  ctaLabel?: string;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  role: 'customer' | 'admin';
  email?: string;
  phone?: string;
  address?: string;
  company?: string;
}

export interface FinancingPrefill {
  itemCategory: 'Real Estate' | 'Investment' | 'Insurance' | 'Technology' | 'Advisory';
  itemTitle: string;
  amount: number;
  mode: 'bnpl' | 'pay_small_small';
}

export const FIELD_LIMITS = {
  idMax: 128,
  nameMax: 120,
  emailMax: 160,
  phoneMax: 40,
  subjectMax: 160,
  messageMax: 2000,
  notesMax: 1000,
  requirementsMax: 1500,
  idPattern: /^[a-zA-Z0-9_-]+$/,
} as const;

export const ADMIN_EMAIL = 'cosanostra.teslimbabalola@gmail.com';
