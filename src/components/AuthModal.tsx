import { useState } from 'react';
import { X, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { registerWithEmail, signInWithEmail } from '../lib/firebase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  reason?: string;
}

export function AuthModal({ open, onClose, onSuccess, reason }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        if (!fullName.trim()) {
          setError('Please enter your full name.');
          setBusy(false);
          return;
        }
        await registerWithEmail(fullName, email, password);
      } else {
        await signInWithEmail(email, password);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password sign-in is not enabled in Firebase Authentication. Enable Email/Password under Authentication > Sign-in method.',
        );
      } else if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
        setError('Incorrect email or password.');
      } else if (msg.includes('email-already-in-use')) {
        setError('An account already exists for that email. Try signing in instead.');
      } else {
        setError(msg.replace('Firebase: ', ''));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0E0E0E] border border-[#C8A24D]/30 p-7 relative">
        <button
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 text-[#BEB8AA] hover:text-[#F6F4EE] p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-36 aspect-[1.28/1] bg-black overflow-hidden mb-3 border border-[#C8A24D]/25">
            <BrandMark variant="full" className="w-full h-full" />
          </div>
          <h2 className="font-display text-3xl text-[#F6F4EE]">
            {mode === 'signin' ? 'Client & Admin Portal' : 'Create Client Account'}
          </h2>
          <p className="text-xs text-[#BEB8AA] mt-1.5 max-w-xs leading-relaxed">
            {reason || 'Access your property reservations, investments, insurance policies, tech orders, BNPL status, and Pay Small Small ledger.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={busy}
          className="w-full gold-button py-3 px-4 text-sm font-semibold rounded-sm mb-5 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{busy ? 'Connecting...' : 'Continue with Google'}</span>
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[11px] text-[#BEB8AA]">or with email</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <div className="flex gap-1 p-1 bg-[#171717] mb-4">
          <button
            type="button"
            onClick={() => { setMode('signin'); setError(''); }}
            className={`flex-1 py-2 text-xs font-medium transition-colors cursor-pointer ${mode === 'signin' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA] hover:text-[#F6F4EE]'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`flex-1 py-2 text-xs font-medium transition-colors cursor-pointer ${mode === 'register' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA] hover:text-[#F6F4EE]'}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Adaeze Okafor"
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-[#BEB8AA] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@company.com"
              className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BEB8AA] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-950/50 border border-red-500/30 text-xs text-red-200 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 border border-[#C8A24D]/50 text-[#DFBE73] text-sm font-medium hover:bg-[#C8A24D]/10 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {mode === 'signin' ? 'Sign In with Email' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}        <div className="flex gap-1 p-1 bg-[#171717] mb-4">
          <button
            type="button"
            onClick={() => { setMode('signin'); setError(''); }}
            className={`flex-1 py-2 text-xs font-medium transition-colors cursor-pointer ${mode === 'signin' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA] hover:text-[#F6F4EE]'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`flex-1 py-2 text-xs font-medium transition-colors cursor-pointer ${mode === 'register' ? 'bg-[#070707] text-[#DFBE73]' : 'text-[#BEB8AA] hover:text-[#F6F4EE]'}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs text-[#BEB8AA] mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Adaeze Okafor"
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-[#BEB8AA] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@company.com"
              className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#BEB8AA] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-950/50 border border-red-500/30 text-xs text-red-200 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 border border-[#C8A24D]/50 text-[#DFBE73] text-sm font-medium hover:bg-[#C8A24D]/10 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {mode === 'signin' ? 'Sign In with Email' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}          <div>
            <label className="block text-xs text-[#BEB8AA] mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                className="w-full bg-[#151515] border border-white/15 px-3.5 py-2.5 pr-12 text-sm text-[#F6F4EE] focus:outline-none focus:border-[#C8A24D]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-[#BEB8AA] hover:text-[#DFBE73]"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
