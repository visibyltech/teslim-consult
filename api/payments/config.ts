import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim() || '';
  const publicKey = process.env.PAYSTACK_PUBLIC_KEY?.trim() || '';
  const configured = secret.startsWith('sk_') && (publicKey.startsWith('pk_'));
  return res.status(200).json({
    paystackConfigured: configured,
    flutterwaveConfigured: false,
    paystackPublicKey: configured ? publicKey : null,
    flutterwavePublicKey: null
  });
}