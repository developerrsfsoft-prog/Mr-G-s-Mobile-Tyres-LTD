import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import type { OpeningHoursConfig, OpeningHoursDay } from '../../types';

const DEFAULT_DAYS: OpeningHoursDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
].map((day) => ({
  day,
  status: '24/7 Emergency & By Appointment',
  open: '00:00',
  close: '23:59',
  is24Hours: true,
}));

export function AdminHoursPage() {
  const { settings, refreshSite } = useSite();
  const [hours, setHours] = useState<OpeningHoursConfig>({
    emergency247: true,
    ownerConfirmed: false,
    note: '',
    days: DEFAULT_DAYS,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (settings?.opening_hours) {
      setHours({
        emergency247: settings.opening_hours.emergency247 ?? true,
        ownerConfirmed: settings.opening_hours.ownerConfirmed ?? false,
        note: settings.opening_hours.note || '',
        days: settings.opening_hours.days?.length ? settings.opening_hours.days : DEFAULT_DAYS,
      });
    }
  }, [settings]);

  const updateDay = (idx: number, field: keyof OpeningHoursDay, value: string | boolean) => {
    setHours((prev) => ({
      ...prev,
      days: (prev.days || []).map((d, i) => (i === idx ? { ...d, [field]: value } : d)),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.updateSettings({
        emergency_callout_available: Boolean(hours.emergency247),
        opening_hours: hours,
      });
      await refreshSite();
      setMessage('Opening hours updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
          Manage Opening Hours
        </h2>
        <p className="text-sm text-slate-500">
          Configure 24/7 emergency availability and structured weekday/weekend fitting hours displayed on the Contact page.
        </p>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</div>}

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={Boolean(hours.emergency247)}
              onChange={(e) => setHours({ ...hours, emergency247: e.target.checked })}
            />
            <span>24/7 Emergency Callouts Active</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={Boolean(hours.ownerConfirmed)}
              onChange={(e) => setHours({ ...hours, ownerConfirmed: e.target.checked })}
            />
            <span>Hours Confirmed by Business Owner</span>
          </label>
        </div>

        <div>
          <label className="label-field">Public Hours Note</label>
          <textarea
            rows={2}
            value={hours.note || ''}
            onChange={(e) => setHours({ ...hours, note: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="space-y-3">
          {(hours.days || []).map((dayItem, idx) => (
            <div key={dayItem.day} className="grid items-center gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-12">
              <div className="font-bold text-brand-charcoal sm:col-span-2">{dayItem.day}</div>
              <div className="sm:col-span-5">
                <input
                  type="text"
                  value={dayItem.status}
                  onChange={(e) => updateDay(idx, 'status', e.target.value)}
                  placeholder="e.g. 08:00 - 18:00 + 24/7 Emergency"
                  className="input-field py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="time"
                  value={dayItem.open}
                  onChange={(e) => updateDay(idx, 'open', e.target.value)}
                  className="input-field py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="time"
                  value={dayItem.close}
                  onChange={(e) => updateDay(idx, 'close', e.target.value)}
                  className="input-field py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-1 text-right">
                <label className="inline-flex items-center gap-1 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(dayItem.is24Hours)}
                    onChange={(e) => updateDay(idx, 'is24Hours', e.target.checked)}
                  />
                  <span>24h</span>
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Opening Hours'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
