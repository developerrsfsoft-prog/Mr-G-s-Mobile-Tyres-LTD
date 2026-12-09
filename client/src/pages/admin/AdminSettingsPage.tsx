import { useCallback, useEffect, useState } from 'react';
import { Database, KeyRound, Save } from 'lucide-react';
import { api, ApiError } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import type { BackupFile, WebsiteSettingsConfig } from '../../types';

export function AdminSettingsPage() {
  const { settings, refreshSite } = useSite();
  const [webSettings, setWebSettings] = useState<WebsiteSettingsConfig>({
    announcementBarEnabled: true,
    announcementBarText: '',
    bookingNotice: '',
    showFacebookRatingBadge: true,
    facebookRatingText: '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Password state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  // Database backups state
  const [backups, setBackups] = useState<BackupFile[]>([]);
  const [backingUp, setBackingUp] = useState(false);

  const loadBackups = useCallback(async () => {
    const res = await api.getBackups();
    setBackups(res.backups);
  }, []);

  useEffect(() => {
    if (settings?.website_settings) {
      setWebSettings(settings.website_settings);
    }
    loadBackups();
  }, [settings, loadBackups]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.updateSettings({ website_settings: webSettings });
      await refreshSite();
      setMessage('Website settings saved.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwErr('New passwords do not match.');
      return;
    }
    try {
      const res = await api.updatePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwMsg(res.message);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwErr(err instanceof ApiError ? err.message : 'Failed to update password.');
    }
  };

  const handleTriggerBackup = async () => {
    setBackingUp(true);
    try {
      await api.createBackup();
      await loadBackups();
    } finally {
      setBackingUp(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
          Manage Website Settings &amp; Security
        </h2>
        <p className="text-sm text-slate-500">
          Control site banners, booking disclaimers, administrator password security, and SQLite database backups.
        </p>
      </div>

      {/* Website Display Settings */}
      <form onSubmit={handleSaveSettings} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">Display &amp; Booking Banners</h3>
        {message && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}

        <label className="inline-flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={Boolean(webSettings.announcementBarEnabled)}
            onChange={(e) => setWebSettings({ ...webSettings, announcementBarEnabled: e.target.checked })}
          />
          <span>Show Top Announcement / 24/7 Emergency Bar</span>
        </label>

        <div>
          <label className="label-field">Top Announcement Bar Text</label>
          <input
            type="text"
            value={webSettings.announcementBarText || ''}
            onChange={(e) => setWebSettings({ ...webSettings, announcementBarText: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="label-field">Booking Confirmation Disclaimer</label>
          <textarea
            rows={3}
            value={webSettings.bookingNotice || ''}
            onChange={(e) => setWebSettings({ ...webSettings, bookingNotice: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Website Settings'}</span>
          </button>
        </div>
      </form>

      {/* SQLite Database Backups */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-brand-red" />
            <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">
              SQLite Database Backups
            </h3>
          </div>
          <button
            type="button"
            onClick={handleTriggerBackup}
            disabled={backingUp}
            className="btn-dark py-2 text-xs"
          >
            {backingUp ? 'Creating Snapshot...' : 'Create SQLite Backup Now'}
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Backups are safely written using SQLite&apos;s online backup API to{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5">server/database/backups/</code>.
        </p>

        {backups.length === 0 ? (
          <p className="text-sm text-slate-500">No backups created yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {backups.map((b) => (
              <div key={b.filename} className="flex items-center justify-between py-2">
                <span className="font-mono font-semibold text-brand-charcoal">{b.filename}</span>
                <span className="text-slate-500">
                  {(b.sizeBytes / 1024).toFixed(1)} KB • {new Date(b.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Change Admin Password */}
      <form onSubmit={handlePasswordChange} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-brand-red" />
          <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">
            Change Administrator Password
          </h3>
        </div>
        {pwMsg && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{pwMsg}</div>}
        {pwErr && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{pwErr}</div>}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-field">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">New Password (min 10 chars)</label>
            <input
              type="password"
              required
              minLength={10}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={10}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-secondary">Update Password</button>
        </div>
      </form>
    </div>
  );
}
