import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Safe constant-time string comparison for webhook signatures
function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Keep recent webhook events in memory for quick admin diagnostics (non-sensitive metadata only)
interface WebhookEventLog {
  gateway: 'paystack' | 'flutterwave';
  event: string;
  reference: string;
  status: string;
  receivedAt: string;
}
const recentWebhookEvents: WebhookEventLog[] = [];

function recordWebhookEvent(entry: WebhookEventLog) {
  recentWebhookEvents.unshift(entry);
  if (recentWebhookEvents.length > 50) {
    recentWebhookEvents.pop();
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Paystack webhook needs raw body for HMAC SHA-512 verification BEFORE json parser
  app.post(
    '/api/payments/webhook/paystack',
    express.raw({ type: 'application/json', limit: '256kb' }),
    (req: Request, res: Response) => {
      const secret = process.env.PAYSTACK_SECRET_KEY || '';
      if (!secret) {
        return res.status(503).json({
          ok: false,
          message: 'Paystack webhook secret is not configured on the server.',
        });
      }

      const signature = String(req.headers['x-paystack-signature'] || '');
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
      const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

      if (!signature || !safeCompare(signature, expected)) {
        return res.status(401).json({ ok: false, message: 'Invalid signature.' });
      }

      try {
        const payload = JSON.parse(rawBody.toString('utf8')) as {
          event?: string;
          data?: { reference?: string; status?: string };
        };
        recordWebhookEvent({
          gateway: 'paystack',
          event: String(payload.event || 'unknown').slice(0, 80),
          reference: String(payload.data?.reference || '').slice(0, 120),
          status: String(payload.data?.status || '').slice(0, 40),
          receivedAt: new Date().toISOString(),
        });
        return res.status(200).json({ ok: true });
      } catch {
        return res.status(400).json({ ok: false, message: 'Malformed payload.' });
      }
    },
  );

  app.use(express.json({ limit: '512kb' }));

  // Flutterwave webhook verifies verif-hash header
  app.post('/api/payments/webhook/flutterwave', (req: Request, res: Response) => {
    const webhookHash = process.env.FLUTTERWAVE_WEBHOOK_HASH || '';
    if (!webhookHash) {
      return res.status(503).json({
        ok: false,
        message: 'Flutterwave webhook hash is not configured on the server.',
      });
    }

    const incomingHash = String(req.headers['verif-hash'] || '');
    if (!incomingHash || !safeCompare(incomingHash, webhookHash)) {
      return res.status(401).json({ ok: false, message: 'Invalid webhook hash.' });
    }

    const body = req.body as {
      event?: string;
      data?: { tx_ref?: string; status?: string };
    };
    recordWebhookEvent({
      gateway: 'flutterwave',
      event: String(body?.event || 'unknown').slice(0, 80),
      reference: String(body?.data?.tx_ref || '').slice(0, 120),
      status: String(body?.data?.status || '').slice(0, 40),
      receivedAt: new Date().toISOString(),
    });
    return res.status(200).json({ ok: true });
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'teslim-cosanostra-consult' });
  });

  // Public gateway availability status (never exposes secret keys)
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const paystackSecret = Boolean(process.env.PAYSTACK_SECRET_KEY);
    const flutterwaveSecret = Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
    res.json({
      paystackConfigured: paystackSecret,
      flutterwaveConfigured: flutterwaveSecret,
      paystackPublicKey: paystackSecret ? process.env.PAYSTACK_PUBLIC_KEY || null : null,
      flutterwavePublicKey: flutterwaveSecret ? process.env.FLUTTERWAVE_PUBLIC_KEY || null : null,
    });
  });

  app.get('/api/payments/webhook-events', (_req: Request, res: Response) => {
    res.json({ ok: true, events: recentWebhookEvents });
  });

  // Initialize real Paystack or Flutterwave transaction (never fakes approvals)
  app.post('/api/payments/initialize', async (req: Request, res: Response) => {
    try {
      const { gateway, email, fullName, amount, purpose, reference, relatedId } = req.body as {
        gateway?: string;
        email?: string;
        fullName?: string;
        amount?: number;
        purpose?: string;
        reference?: string;
        relatedId?: string;
      };

      if (gateway !== 'paystack' && gateway !== 'flutterwave') {
        return res.status(400).json({ ok: false, configured: false, message: 'Invalid payment gateway.' });
      }
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount < 100 || numericAmount > 500_000_000) {
        return res.status(400).json({ ok: false, configured: false, message: 'Amount must be between ₦100 and ₦500,000,000.' });
      }
      const safeEmail = typeof email === 'string' ? email.trim() : '';
      if (!safeEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
        return res.status(400).json({ ok: false, configured: false, message: 'A valid email address is required.' });
      }
      const safeRef =
        typeof reference === 'string' && /^[a-zA-Z0-9_-]{4,100}$/.test(reference.trim())
          ? reference.trim()
          : `TCC-${Date.now().toString(36).toUpperCase()}`;
      const safePurpose = typeof purpose === 'string' ? purpose.trim().slice(0, 160) : 'Teslim Cosanostra Consult Payment';
      const safeName = typeof fullName === 'string' ? fullName.trim().slice(0, 120) : 'Client';

      const baseUrl =
        process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
      const callbackUrl = `${baseUrl.replace(/\/$/, '')}/?payment_ref=${encodeURIComponent(safeRef)}&gateway=${gateway}`;

      if (gateway === 'paystack') {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;
        if (!secretKey) {
          return res.status(503).json({
            ok: false,
            configured: false,
            requiredEnv: ['PAYSTACK_SECRET_KEY', 'PAYSTACK_PUBLIC_KEY'],
            message:
              'Paystack credentials are not yet configured. Add PAYSTACK_SECRET_KEY and PAYSTACK_PUBLIC_KEY in Settings -> Secrets to enable live checkout.',
          });
        }

        const response = await fetch('https://api.paystack.co/transaction/initialize', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${secretKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: safeEmail,
            amount: Math.round(numericAmount * 100), // Paystack expects kobo
            currency: 'NGN',
            reference: safeRef,
            callback_url: callbackUrl,
            metadata: {
              purpose: safePurpose,
              fullName: safeName,
              relatedId: typeof relatedId === 'string' ? relatedId.slice(0, 120) : '',
            },
          }),
        });
        const data = (await response.json()) as {
          status?: boolean;
          message?: string;
          data?: { authorization_url?: string; reference?: string };
        };
        if (!response.ok || !data.status || !data.data?.authorization_url) {
          return res.status(502).json({
            ok: false,
            configured: true,
            message: data.message || 'Unable to initialize Paystack checkout.',
          });
        }
        return res.json({
          ok: true,
          configured: true,
          authorizationUrl: data.data.authorization_url,
          reference: data.data.reference || safeRef,
        });
      }

      // Flutterwave branch
      const flwSecret = process.env.FLUTTERWAVE_SECRET_KEY;
      if (!flwSecret) {
        return res.status(503).json({
          ok: false,
          configured: false,
          requiredEnv: ['FLUTTERWAVE_SECRET_KEY', 'FLUTTERWAVE_PUBLIC_KEY', 'FLUTTERWAVE_WEBHOOK_HASH'],
          message:
            'Flutterwave credentials are not yet configured. Add FLUTTERWAVE_SECRET_KEY, FLUTTERWAVE_PUBLIC_KEY, and FLUTTERWAVE_WEBHOOK_HASH in Settings -> Secrets to enable live checkout.',
        });
      }

      const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${flwSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tx_ref: safeRef,
          amount: numericAmount,
          currency: 'NGN',
          redirect_url: callbackUrl,
          customer: { email: safeEmail, name: safeName },
          customizations: {
            title: 'Teslim Cosanostra Consult',
            description: safePurpose,
          },
          meta: {
            relatedId: typeof relatedId === 'string' ? relatedId.slice(0, 120) : '',
          },
        }),
      });
      const flwData = (await flwRes.json()) as {
        status?: string;
        message?: string;
        data?: { link?: string };
      };
      if (!flwRes.ok || flwData.status !== 'success' || !flwData.data?.link) {
        return res.status(502).json({
          ok: false,
          configured: true,
          message: flwData.message || 'Unable to initialize Flutterwave checkout.',
        });
      }
      return res.json({
        ok: true,
        configured: true,
        authorizationUrl: flwData.data.link,
        reference: safeRef,
      });
    } catch (err) {
      console.error('Payment initialization error:', err);
      return res.status(500).json({ ok: false, configured: false, message: 'Server error initializing payment.' });
    }
  });

  // Verify real payment transaction with gateway API
  app.get('/api/payments/verify', async (req: Request, res: Response) => {
    try {
      const gateway = String(req.query.gateway || '');
      const reference = String(req.query.reference || '').trim();
      const transactionId = String(req.query.transaction_id || '').trim();

      if (gateway !== 'paystack' && gateway !== 'flutterwave') {
        return res.status(400).json({ ok: false, verified: false, configured: false, message: 'Invalid gateway.' });
      }
      if (!/^[a-zA-Z0-9_-]{4,120}$/.test(reference)) {
        return res.status(400).json({ ok: false, verified: false, configured: false, message: 'Invalid payment reference.' });
      }

      if (gateway === 'paystack') {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;
        if (!secretKey) {
          return res.status(503).json({
            ok: false,
            verified: false,
            configured: false,
            message: 'Paystack secret key is not configured on the server.',
          });
        }
        const verifyRes = await fetch(
          `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
          { headers: { Authorization: `Bearer ${secretKey}` } },
        );
        const data = (await verifyRes.json()) as {
          status?: boolean;
          data?: { status?: string; amount?: number; currency?: string; paid_at?: string; reference?: string };
        };
        const verified = Boolean(verifyRes.ok && data.status && data.data?.status === 'success');
        return res.json({
          ok: true,
          configured: true,
          verified,
          status: data.data?.status || 'unknown',
          amount: data.data?.amount ? data.data.amount / 100 : undefined,
          currency: data.data?.currency || 'NGN',
          paidAt: data.data?.paid_at,
          reference: data.data?.reference || reference,
        });
      }

      const flwSecret = process.env.FLUTTERWAVE_SECRET_KEY;
      if (!flwSecret) {
        return res.status(503).json({
          ok: false,
          verified: false,
          configured: false,
          message: 'Flutterwave secret key is not configured on the server.',
        });
      }
      const verifyUrl = transactionId && /^[0-9]+$/.test(transactionId)
        ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`
        : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`;
      const flwRes = await fetch(verifyUrl, {
        headers: { Authorization: `Bearer ${flwSecret}` },
      });
      const flwData = (await flwRes.json()) as {
        status?: string;
        data?: { status?: string; amount?: number; currency?: string; created_at?: string; tx_ref?: string };
      };
      const verified = Boolean(flwRes.ok && flwData.status === 'success' && flwData.data?.status === 'successful');
      return res.json({
        ok: true,
        configured: true,
        verified,
        status: flwData.data?.status || 'unknown',
        amount: flwData.data?.amount,
        currency: flwData.data?.currency || 'NGN',
        paidAt: flwData.data?.created_at,
        reference: flwData.data?.tx_ref || reference,
      });
    } catch (err) {
      console.error('Payment verify error:', err);
      return res.status(500).json({ ok: false, verified: false, configured: false, message: 'Server error verifying payment.' });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Teslim Cosanostra Consult server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
