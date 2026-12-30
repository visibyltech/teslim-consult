import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, message: 'Method not allowed.' });
  try {
    const { email, fullName, amount, purpose, reference, relatedId } = req.body || {};
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!secretKey || !secretKey.startsWith('sk_')) {
      return res.status(503).json({ ok: false, configured: false, message: 'Paystack secret key is missing or malformed in the production environment.' });
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 100 || numericAmount > 500_000_000)
      return res.status(400).json({ ok: false, configured: true, message: 'Payment amount must be between ₦100 and ₦500,000,000.' });
    const safeEmail = typeof email === 'string' ? email.trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail))
      return res.status(400).json({ ok: false, configured: true, message: 'Please sign in with a valid email address.' });
    const safeRef = typeof reference === 'string' && /^[a-zA-Z0-9_-]{4,100}$/.test(reference.trim())
      ? reference.trim() : `TCC-${Date.now().toString(36).toUpperCase()}`;
    const origin = process.env.APP_URL || `https://${req.headers.host}`;
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: safeEmail, amount: Math.round(numericAmount * 100), currency: 'NGN',
        reference: safeRef,
        callback_url: `${origin.replace(/\/$/, '')}/?payment_ref=${encodeURIComponent(safeRef)}&gateway=paystack`,
        metadata: { purpose: String(purpose || 'Teslim Cosanostra Consult Payment').slice(0,160), fullName: String(fullName || 'Client').slice(0,120), relatedId: String(relatedId || '').slice(0,120) }
      })
    });
    const data = await response.json();
    if (!response.ok || !data.status || !data.data?.authorization_url)
      return res.status(502).json({ ok: false, configured: true, message: data.message || 'Paystack rejected checkout initialization. Confirm the secret key is valid and matches the selected Paystack account.' });
    return res.status(200).json({ ok: true, configured: true, authorizationUrl: data.data.authorization_url, reference: data.data.reference || safeRef });
  } catch (error) {
    console.error('Paystack initialization failed:', error);
    return res.status(500).json({ ok: false, configured: false, message: 'Unable to initialize Paystack payment right now.' });
  }
}