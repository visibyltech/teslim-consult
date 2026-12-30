import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ ok: false, verified: false, message: 'Method not allowed.' });
  const reference = String(req.query.reference || '').trim();
  if (!/^[a-zA-Z0-9_-]{4,120}$/.test(reference))
    return res.status(400).json({ ok: false, verified: false, configured: true, message: 'Invalid payment reference.' });
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim() || '';
  if (!secret.startsWith('sk_'))
    return res.status(503).json({ ok: false, verified: false, configured: false, message: 'Paystack secret key is missing or malformed in the production environment.' });
  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secret}` }
    });
    const data = await response.json();
    const verified = Boolean(response.ok && data.status && data.data?.status === 'success' && data.data?.currency === 'NGN');
    return res.status(200).json({
      ok: true, configured: true, verified,
      status: data.data?.status || data.message || 'unknown',
      amount: typeof data.data?.amount === 'number' ? data.data.amount / 100 : undefined,
      currency: data.data?.currency || 'NGN',
      paidAt: data.data?.paid_at,
      reference: data.data?.reference || reference,
      message: data.message
    });
  } catch {
    return res.status(502).json({ ok: false, verified: false, configured: true, message: 'Could not reach Paystack to verify this transaction.' });
  }
}