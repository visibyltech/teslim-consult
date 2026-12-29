import { useEffect, useState } from 'react';
import { X, AlertCircle, Lock, ExternalLink, CheckCircle2 } from 'lucide-react';
import type { PaymentGateway, UserProfile } from '../types/domain';
import { formatNaira, generateReference } from '../lib/format';
import {
  fetchGatewayConfig,
  initializeGatewayPayment,
  type GatewayConfigResponse,
} from '../lib/payments';
import { recordPaymentAttempt } from '../lib/db';
import { auth } from '../lib/firebase';

export interface PaymentModalRequest {
  amount: number;
  purpose: string;
  relatedId?: string;
}

interface PaymentModalProps {
  request: PaymentModalRequest | null;
  user: UserProfile | null;
  onClose: () => void;
  onRequireAuth: () => void;
  onPaymentRecorded?: (reference: string) => void;
}

export function PaymentModal({
  request,
  user,
  onClose,
  onRequireAuth,
  onPaymentRecorded,
}: PaymentModalProps) {
  const [gateway, setGateway] = useState<PaymentGateway>('paystack');
  const [config, setConfig] = useState<GatewayConfigResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'error' | 'info' | 'success'; text: string; url?: string } | null>(null);

  useEffect(() => {
    if (!request) return;
    setNotice(null);
    void fetchGatewayConfig().then(setConfig);
  }, [request]);

  if (!request) return null;

  async function handleCheckout() {
    if (!request) return;
    if (!user) {
      onRequireAuth();
      return;
    }

    setBusy(true);
    setNotice(null);
    const reference = generateReference(gateway === 'paystack' ? 'PSK' : 'FLW');

    try {
      const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : undefined;
      const result = await initializeGatewayPayment(
        {
          gateway,
          email: user.email || auth.currentUser?.email || '',
          fullName: user.displayName,
          amount: request.amount,
          purpose: request.purpose,
          reference,
          relatedId: request.relatedId,
        },
        idToken,
      );

      if (!result.configured) {
        await recordPaymentAttempt({
          userId: user.uid,
          reference,
          gateway,
          purpose: request.purpose,
          relatedId: request.relatedId,
          amount: request.amount,
          status: 'pending_verification',
        });
        onPaymentRecorded?.(reference);
        setNotice({
          type: 'info',
          text: `${result.message || 'Gateway credentials are not yet set.'} Your reference ${reference} has been saved in your portal as Pending Verification — no payment has been charged or marked paid.`,
        });
        return;
      }

      if (!result.ok || !result.authorizationUrl) {
        setNotice({
          type: 'error',
          text: result.message || 'Could not initialize gateway checkout. Please try again.',
        });
        return;
      }

      await recordPaymentAttempt({
        userId: user.uid,
        reference: result.reference || reference,
        gateway,
        purpose: request.purpose,
        relatedId: request.relatedId,
        amount: request.amount,
        status: 'initialized',
      });
      onPaymentRecorded?.(result.reference || reference);

      setNotice({
        type: 'success',
        text: `Checkout initialized with reference ${result.reference || reference}. Proceed securely via ${gateway === 'paystack' ? 'Paystack' : 'Flutterwave'}.`,
        url: result.authorizationUrl,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to reach payment service.',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#0E0E0E] border border-[#C8A24D]/35 p-7 relative">
        <button
          onClick={onClose}
          aria-label="Close payment window"
          className="absolute top-4 right-4 text-[#BEB8AA] hover:text-[#F6F4EE] p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs text-[#C8A24D] mb-2">
          <Lock className="w-3.5 h-3.5" />
          <span>Verified Server-Side Gateway Checkout</span>
        </div>
        <h2 className="font-display text-3xl text-[#F6F4EE] mb-1">Complete Payment</h2>
        <p className="text-sm text-[#BEB8AA] mb-5">{request.purpose}</p>

        <div className="border border-white/10 bg-[#141414] p-4 flex items-center justify-between mb-5">
          <span className="text-xs text-[#BEB8AA]">Amount Due (NGN)</span>
          <span className="font-mono text-xl font-medium text-[#DFBE73] tabular-nums">
            {formatNaira(request.amount)}
          </span>
        </div>

        <p className="text-xs text-[#BEB8AA] mb-2">Select Payment Gateway</p>
        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => setGateway('paystack')}
            className={`p-3.5 text-left border transition-colors cursor-pointer ${
              gateway === 'paystack'
                ? 'border-[#C8A24D] bg-[#C8A24D]/10 text-[#F6F4EE]'
                : 'border-white/10 bg-[#141414] text-[#BEB8AA] hover:border-white/30'
            }`}
          >
            <div className="text-sm font-semibold">Paystack</div>
            <div className="text-[11px] mt-0.5 text-[#BEB8AA]">
              {config?.paystackConfigured ? 'Keys configured' : 'Credentials required'}
            </div>
          </button>
          <button
            type="button"
            onClick={() => setGateway('flutterwave')}
            className={`p-3.5 text-left border transition-colors cursor-pointer ${
              gateway === 'flutterwave'
                ? 'border-[#C8A24D] bg-[#C8A24D]/10 text-[#F6F4EE]'
                : 'border-white/10 bg-[#141414] text-[#BEB8AA] hover:border-white/30'
            }`}
          >
            <div className="text-sm font-semibold">Flutterwave</div>
            <div className="text-[11px] mt-0.5 text-[#BEB8AA]">
              {config?.flutterwaveConfigured ? 'Keys configured' : 'Credentials required'}
            </div>
          </button>
        </div>

        {notice && (
          <div
            className={`p-3.5 mb-5 border text-xs leading-relaxed flex items-start gap-2 ${
              notice.type === 'error'
                ? 'bg-red-950/50 border-red-500/30 text-red-200'
                : notice.type === 'success'
                  ? 'bg-[#171B14] border-[#C8A24D]/40 text-[#F6F4EE]'
                  : 'bg-[#17140D] border-[#C8A24D]/35 text-[#E8CE8B]'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#DFBE73]" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DFBE73]" />
            )}
            <div className="space-y-2">
              <p>{notice.text}</p>
              {notice.url && (
                <a
                  href={notice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#DFBE73] underline underline-offset-4 font-medium"
                >
                  <span>Open Secure Gateway Checkout</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleCheckout}
            disabled={busy}
            className="flex-1 gold-button py-3 px-5 text-sm font-semibold rounded-sm disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'Initializing...' : user ? `Proceed with ${gateway === 'paystack' ? 'Paystack' : 'Flutterwave'}` : 'Sign In to Pay'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-5 text-sm border border-white/15 text-[#BEB8AA] hover:text-[#F6F4EE] cursor-pointer"
          >
            Close
          </button>
        </div>

        <p className="text-[11px] text-[#BEB8AA]/80 mt-4 leading-relaxed">
          All transactions are verified server-side via signed webhooks and gateway verification APIs. No payment is marked verified without confirmed settlement.
        </p>
      </div>
    </div>
  );
}
