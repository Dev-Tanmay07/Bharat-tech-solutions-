import React, { useState } from 'react';
import { KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { Link } from '../../lib/router';
import { useStore } from '../../context/StoreContext';

interface AdminAuthViewProps {
  onAuthenticated: () => void;
}

export function AdminAuthView({ onAuthenticated }: AdminAuthViewProps) {
  const { addToast } = useStore();
  const [mode, setMode] = useState<'login' | 'mfa' | 'recover'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your administrator email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');
      if (data.mfaRequired) {
        setMode('mfa');
        addToast('Two-step verification code required.', 'info');
        return;
      }
      addToast('Signed in to administrator dashboard.', 'success');
      onAuthenticated();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/mfa-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code: mfaCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid verification code.');
      addToast('Two-step verification confirmed.', 'success');
      onAuthenticated();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim()) {
      setErrorMsg('Enter your administrator email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/recover-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not issue recovery code.');
      setRecoverySent(true);
      addToast(data.message, 'info');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/recover-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          recovery_code: recoveryCode.trim(),
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password reset failed.');
      addToast('Password updated. Please sign in.', 'success');
      setMode('login');
      setPassword('');
      setRecoveryCode('');
      setNewPassword('');
      setRecoverySent(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#17191C] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-[#22252A] bg-white p-8 shadow-2xl space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold tracking-[0.08em] text-[#8A6D46]">
              BHARAT TECH SOLUTIONS
            </span>
            <Link to="/" className="text-xs font-medium text-[#777777] hover:text-[#171717]">
              Back to Storefront
            </Link>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#171717]">
            {mode === 'login'
              ? 'Administrator Sign In'
              : mode === 'mfa'
                ? 'Two-Step Verification'
                : 'Recover Administrator Access'}
          </h1>
          <p className="text-xs leading-relaxed text-[#777777]">
            {mode === 'login'
              ? 'Restricted to authorized Bharat Tech Solutions administrators. Protected by server-side session verification.'
              : mode === 'mfa'
                ? 'Enter the 6-digit verification code issued for this administrator account.'
                : 'Request a recovery code and set a new password (minimum 8 characters).'}
          </p>
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            {errorMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#171717]">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bharattechsolutions.in"
                className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#17191C] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#171717]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#17191C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#17191C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#22252A] disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-[#C4A47C]" />
              <span>{loading ? 'Verifying...' : 'Sign In to Dashboard'}</span>
            </button>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setMode('recover');
                }}
                className="text-xs font-medium text-[#777777] hover:text-[#171717]"
              >
                Forgot password?
              </button>
            </div>
          </form>
        )}

        {mode === 'mfa' && (
          <form onSubmit={handleMfaVerify} className="space-y-4">
            <div>
              <label htmlFor="admin-mfa" className="block text-xs font-semibold text-[#171717]">
                6-Digit Verification Code
              </label>
              <input
                id="admin-mfa"
                type="text"
                inputMode="numeric"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="000000"
                className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-center font-mono-num text-lg tracking-widest"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#17191C] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ShieldCheck className="h-4 w-4 text-[#C4A47C]" />
              <span>{loading ? 'Verifying Code...' : 'Verify & Open Dashboard'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className="w-full text-xs text-[#777777] hover:text-[#171717]"
            >
              Return to Sign In
            </button>
          </form>
        )}

        {mode === 'recover' && (
          <div className="space-y-4">
            {!recoverySent ? (
              <form onSubmit={handleRecoverRequest} className="space-y-4">
                <div>
                  <label htmlFor="rec-email" className="block text-xs font-semibold text-[#171717]">
                    Registered Administrator Email
                  </label>
                  <input
                    id="rec-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#17191C] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <KeyRound className="h-4 w-4 text-[#C4A47C]" />
                  <span>{loading ? 'Requesting...' : 'Request Recovery Code'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRecoverReset} className="space-y-4">
                <div>
                  <label htmlFor="rec-code" className="block text-xs font-semibold text-[#171717]">
                    6-Digit Recovery Code
                  </label>
                  <input
                    id="rec-code"
                    type="text"
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label htmlFor="rec-new-pass" className="block text-xs font-semibold text-[#171717]">
                    New Password
                  </label>
                  <input
                    id="rec-new-pass"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#17191C] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  {loading ? 'Updating Password...' : 'Reset Password'}
                </button>
              </form>
            )}
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setRecoverySent(false);
              }}
              className="w-full text-xs text-[#777777] hover:text-[#171717]"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
