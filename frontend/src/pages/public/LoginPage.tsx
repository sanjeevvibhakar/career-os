import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { MAX_PIN_ATTEMPTS, PIN_REGEX, useAuthStore } from '../../stores/authStore';
import { extractApiErrorMessage } from '../../services/api';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

type LoginMode = 'password' | 'pin';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    loginWithPassword,
    unlockWithDevicePin,
    devicePinHash,
    devicePinSalt,
    token,
    pinLockedUntil,
    user,
    userName,
  } = useAuthStore();

  const hasQuickPin = Boolean(devicePinHash && devicePinSalt && token);
  const [mode, setMode] = useState<LoginMode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!hasQuickPin && mode === 'pin') {
      setMode('password');
    }
  }, [hasQuickPin, mode]);

  useEffect(() => {
    const current = Date.now();
    setNow(current);
    if (pinLockedUntil === null || current >= pinLockedUntil) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const tick = Date.now();
      setNow(tick);
      if (tick >= pinLockedUntil) {
        setError('');
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [pinLockedUntil]);

  const isPinLocked = pinLockedUntil !== null && now < pinLockedUntil;
  const remainingLockSeconds =
    isPinLocked && pinLockedUntil !== null
      ? Math.max(1, Math.ceil((pinLockedUntil - now) / 1000))
      : 0;

  const displayName = user?.name || userName || 'Sanjeev';

  const handleModeSwitch = (nextMode: LoginMode) => {
    setMode(nextMode);
    setError('');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithPassword(trimmedEmail, password);
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(extractApiErrorMessage(err, 'Invalid email or password. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const currentLockUntil = useAuthStore.getState().pinLockedUntil;
    if (currentLockUntil !== null && Date.now() < currentLockUntil) {
      const waitSeconds = Math.max(1, Math.ceil((currentLockUntil - Date.now()) / 1000));
      setError(
        `Quick PIN is locked for ${waitSeconds}s due to too many failed attempts. Please wait or use Email & Password.`
      );
      return;
    }

    if (!PIN_REGEX.test(pin)) {
      setError('Please enter your 4 to 6 digit device Quick PIN.');
      return;
    }

    setIsSubmitting(true);
    try {
      const unlocked = await unlockWithDevicePin(pin);
      if (unlocked) {
        navigate('/dashboard');
        return;
      }

      const latest = useAuthStore.getState();
      if (latest.pinLockedUntil !== null && Date.now() < latest.pinLockedUntil) {
        const waitSeconds = Math.max(1, Math.ceil((latest.pinLockedUntil - Date.now()) / 1000));
        setError(
          `Too many failed PIN attempts. Quick PIN is locked for ${waitSeconds}s — please wait or switch to Email & Password.`
        );
      } else {
        const remainingAttempts = Math.max(1, MAX_PIN_ATTEMPTS - latest.pinAttempts);
        setError(`Invalid PIN. ${remainingAttempts} attempt(s) remaining.`);
      }
      setPin('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const alertMessage =
    mode === 'pin' && isPinLocked
      ? `Too many failed PIN attempts. Quick PIN is locked for ${remainingLockSeconds}s — please wait or sign in with Email & Password.`
      : error;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4 py-8">
      <Card className="w-full max-w-md p-8 shadow-2xl border-[var(--border)]">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-500/10 text-blue-500 mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            {mode === 'password'
              ? 'Sign in with your Career OS credentials'
              : 'Unlock this device with your Quick PIN'}
          </p>
        </div>

        {hasQuickPin && (
          <div
            role="tablist"
            aria-label="Sign in method"
            className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'password'}
              onClick={() => handleModeSwitch('password')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'password'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email & Password</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'pin'}
              onClick={() => handleModeSwitch('pin')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'pin'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Quick PIN</span>
            </button>
          </div>
        )}

        {alertMessage && (
          <div
            role="alert"
            className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex flex-col gap-2"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{alertMessage}</span>
            </div>
            {mode === 'pin' && isPinLocked && (
              <button
                type="button"
                onClick={() => handleModeSwitch('password')}
                className="self-start text-xs font-semibold text-blue-400 hover:text-blue-300 underline cursor-pointer"
              >
                Use Email & Password instead
              </button>
            )}
          </div>
        )}

        {mode === 'password' ? (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-sm font-medium text-[var(--text-secondary)]"
              >
                Email Address
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
                autoFocus
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-password"
                className="text-sm font-medium text-[var(--text-secondary)]"
              >
                Password
              </label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-base mt-2"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handlePinSubmit} className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-quick-pin"
                className="text-sm font-medium text-[var(--text-secondary)]"
              >
                Device Quick PIN
              </label>
              <Input
                id="login-quick-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="4–6 digit PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="text-center text-2xl tracking-widest"
                maxLength={6}
                disabled={isSubmitting || isPinLocked}
                autoFocus
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-base"
              loading={isSubmitting}
              disabled={isSubmitting || isPinLocked}
            >
              {isSubmitting ? 'Unlocking...' : 'Unlock OS'}
            </Button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-col items-center gap-2 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Evaluating the portfolio?</span>
          </div>
          <Link
            to="/demo"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
          >
            <span>Explore Read-Only Recruiter Demo (/demo)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Card>
    </div>
  );
};
