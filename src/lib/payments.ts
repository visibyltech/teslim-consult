import type { PaymentGateway } from '../types/domain';

export interface GatewayConfigResponse {
  paystackConfigured: boolean;
  flutterwaveConfigured: boolean;
  paystackPublicKey: string | null;
  flutterwavePublicKey: string | null;
}

export interface InitializePaymentInput {
  gateway: PaymentGateway;
  email: string;
  fullName: string;
  amount: number;
  purpose: string;
  reference: string;
  relatedId?: string;
}

export interface InitializePaymentResult {
  ok: boolean;
  configured: boolean;
  authorizationUrl?: string;
  reference?: string;
  requiredEnv?: string[];
  message?: string;
}

export interface VerifyPaymentResult {
  ok: boolean;
  verified: boolean;
  configured: boolean;
  status?: string;
  amount?: number;
  currency?: string;
  paidAt?: string;
  reference?: string;
  message?: string;
}

export async function fetchGatewayConfig(): Promise<GatewayConfigResponse> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) throw new Error('Failed to load payment gateway status');
    return (await res.json()) as GatewayConfigResponse;
  } catch {
    return {
      paystackConfigured: false,
      flutterwaveConfigured: false,
      paystackPublicKey: null,
      flutterwavePublicKey: null,
    };
  }
}

export async function initializeGatewayPayment(
  input: InitializePaymentInput,
  idToken?: string,
): Promise<InitializePaymentResult> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (idToken) headers.Authorization = `Bearer ${idToken}`;

  const res = await fetch('/api/payments/initialize', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const data = (await res.json()) as InitializePaymentResult;
  return data;
}

export async function verifyGatewayPayment(
  gateway: PaymentGateway,
  reference: string,
  transactionId?: string,
  idToken?: string,
): Promise<VerifyPaymentResult> {
  const headers: Record<string, string> = {};
  if (idToken) headers.Authorization = `Bearer ${idToken}`;

  const params = new URLSearchParams({ gateway, reference });
  if (transactionId) params.set('transaction_id', transactionId);

  const res = await fetch(`/api/payments/verify?${params.toString()}`, { headers });
  return (await res.json()) as VerifyPaymentResult;
}
