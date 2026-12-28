import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoutIcon, SpinnerIcon } from '../../components/ui/Icons';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';

export function AdminSettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setIsSavingProfile(true);
    try {
      await apiRequest('/auth/me', {
        method: 'PATCH',
        body: { fullName, email },
      });
      await refreshUser();
      setBanner({ type: 'success', text: 'Admin profile updated.' });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update profile.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setIsSavingPassword(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setBanner({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to change password.',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <header>
        <span className="font-label text-label-sm text-admin-success uppercase tracking-wider">
          Account &amp; Security
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-display-md text-admin-primary">
          Admin Settings
        </h1>
        <p className="font-body text-body-md text-admin-muted">
          Manage your administrator account details and password.
        </p>
      </header>

      {banner && (
        <div
          className={`p-4 rounded-md border font-body text-body-sm ${
            banner.type === 'success'
              ? 'bg-admin-success/10 border-admin-success/30 text-admin-success'
              : 'bg-light-error-container border-light-error/30 text-light-on-error-container'
          }`}
        >
          {banner.text}
        </div>
      )}

      <form
        onSubmit={handleProfileSave}
        className="bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 shadow-[0_2px_10px_rgba(51,33,38,0.03)]"
      >
        <h2 className="font-headline text-headline-md text-admin-primary">
          Administrator Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-admin-muted">
              Username
            </span>
            <input
              disabled
              value={user?.username ?? ''}
              className="px-3 py-2 rounded bg-admin-sidebar/60 border border-admin-border text-admin-muted font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-admin-muted">
              Role
            </span>
            <input
              disabled
              value={user?.role ?? 'ADMIN'}
              className="px-3 py-2 rounded bg-admin-sidebar/60 border border-admin-border text-admin-success font-mono text-body-sm font-medium"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-admin-muted">
              Full Name
            </span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-admin-muted">
              Email Address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSavingProfile}
            className="inline-flex items-center gap-2 px-5 py-2 rounded bg-admin-primary text-white hover:bg-admin-primary-hover font-label text-label-md cursor-pointer disabled:opacity-60 transition-colors"
          >
            {isSavingProfile && <SpinnerIcon className="w-4 h-4 animate-spin" />}
            Save Profile
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 shadow-[0_2px_10px_rgba(51,33,38,0.03)]"
      >
        <h2 className="font-headline text-headline-md text-admin-primary">
          Change Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-admin-muted">
              Current Password
            </span>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-admin-muted">
              New Password (min 6 characters)
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSavingPassword}
            className="inline-flex items-center gap-2 px-5 py-2 rounded bg-admin-gold text-admin-text hover:brightness-95 font-label text-label-md cursor-pointer disabled:opacity-60 shadow-sm"
          >
            {isSavingPassword && (
              <SpinnerIcon className="w-4 h-4 animate-spin" />
            )}
            Update Password
          </button>
        </div>
      </form>

      <section className="bg-admin-card border border-light-error/30 rounded-lg p-6 flex items-center justify-between gap-4 shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
        <div>
          <h3 className="font-title text-title-md text-admin-text">Sign Out</h3>
          <p className="font-body text-body-sm text-admin-muted">
            End your current administrator session on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout(true);
            navigate('/login');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-error/40 text-light-error hover:bg-light-error-container font-label text-label-md cursor-pointer transition-colors"
        >
          <LogoutIcon className="w-4 h-4" />
          Sign Out
        </button>
      </section>
    </div>
  );
}
