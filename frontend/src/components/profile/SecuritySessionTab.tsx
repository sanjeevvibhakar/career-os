import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PIN_REGEX, useAuthStore } from '../../stores/authStore';
import { authApi } from '../../services/api';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

function extractApiError(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const response = (err as { response?: { data?: { message?: unknown } } }).response;
    if (typeof response?.data?.message === 'string' && response.data.message.trim().length > 0) {
      return response.data.message;
    }
  }
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }
  return fallback;
}

export const SecuritySessionTab: React.FC = () => {
  const navigate = useNavigate();
  const { token, devicePinHash, setDevicePin, clearDevicePin, lockSession, logout } =
    useAuthStore();

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Quick PIN state
  const [pinInput, setPinInput] = useState('');
  const [isSavingPin, setIsSavingPin] = useState(false);
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState('');

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!token) {
      setPasswordError('Sign in with your account password to change your password online.');
      return;
    }

    if (!currentPassword) {
      setPasswordError('Current password is required.');
      return;
    }

    if (newPassword.length < 10) {
      setPasswordError('New password must be at least 10 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await authApi.changePassword({
        currentPassword,
        newPassword,
      });
      setPasswordSuccess(response.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setPasswordError(extractApiError(err, 'Unable to update password. Please try again.'));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    setPinSuccess('');

    if (!PIN_REGEX.test(pinInput)) {
      setPinError('Device PIN must be 4 to 6 digits.');
      return;
    }

    setIsSavingPin(true);
    try {
      await setDevicePin(pinInput);
      setPinInput('');
      setPinSuccess('Offline Quick PIN saved on this device.');
    } catch (err: unknown) {
      setPinError(extractApiError(err, 'Failed to save device Quick PIN.'));
    } finally {
      setIsSavingPin(false);
    }
  };

  const handleClearPin = () => {
    setPinError('');
    setPinSuccess('');
    clearDevicePin();
    setPinSuccess('Offline Quick PIN removed from this device.');
  };

  const handleLockScreen = () => {
    lockSession();
    navigate('/login');
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Change Account Password */}
      <Card className="p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck size={18} className="text-blue-400" />
              <span>Change Account Password</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Update your primary Career OS password (minimum 10 characters).
            </p>
          </div>
          {passwordSuccess && (
            <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              <Check size={13} /> {passwordSuccess}
            </span>
          )}
        </div>

        {!token && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>
              No active online session token found. Sign in with your account password to change
              your password online.
            </span>
          </div>
        )}

        {passwordError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2"
          >
            <AlertCircle size={15} className="shrink-0" />
            <span>{passwordError}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="current-password" className="text-xs font-semibold text-gray-300">
              Current Password
            </label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              disabled={!token || isChangingPassword}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="new-password" className="text-xs font-semibold text-gray-300">
                New Password
              </label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 10 characters"
                disabled={!token || isChangingPassword}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="confirm-password" className="text-xs font-semibold text-gray-300">
                Confirm New Password
              </label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                disabled={!token || isChangingPassword}
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              variant="primary"
              loading={isChangingPassword}
              disabled={!token || isChangingPassword}
            >
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      {/* Section 2: Offline Device Quick-Unlock PIN */}
      <Card className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <KeyRound size={18} className="text-purple-400" />
              <span>Offline Device Quick-Unlock PIN</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Set a local 4–6 digit PIN to unlock this browser quickly when you lock the screen.
            </p>
          </div>
          <span
            className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border self-start sm:self-auto ${
              devicePinHash
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                : 'bg-white/5 text-gray-400 border-white/10'
            }`}
          >
            {devicePinHash ? 'Quick PIN Active' : 'Not Configured'}
          </span>
        </div>

        {pinError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2"
          >
            <AlertCircle size={15} className="shrink-0" />
            <span>{pinError}</span>
          </div>
        )}

        {pinSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs flex items-center gap-2">
            <Check size={15} className="shrink-0" />
            <span>{pinSuccess}</span>
          </div>
        )}

        <form onSubmit={handleSavePin} className="space-y-4">
          <div className="flex flex-col gap-1.5 max-w-xs">
            <label htmlFor="device-quick-pin" className="text-xs font-semibold text-gray-300">
              Device Quick PIN (4–6 digits)
            </label>
            <Input
              id="device-quick-pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••"
              disabled={isSavingPin}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary" loading={isSavingPin} disabled={isSavingPin}>
              Save Quick PIN
            </Button>

            {devicePinHash && (
              <Button
                type="button"
                variant="danger"
                onClick={handleClearPin}
                disabled={isSavingPin}
                className="gap-1.5"
              >
                <Trash2 size={14} />
                <span>Remove Quick PIN</span>
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Section 3: Session Controls */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="border-b border-white/10 pb-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Lock size={18} className="text-amber-400" />
            <span>Session Controls</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Lock the screen to require Quick PIN or password, or sign out completely from this
            device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" onClick={handleLockScreen} className="gap-2">
            <Lock size={15} />
            <span>Lock Screen</span>
          </Button>

          <Button type="button" variant="danger" onClick={handleSignOut} className="gap-2">
            <LogOut size={15} />
            <span>Sign Out</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};
