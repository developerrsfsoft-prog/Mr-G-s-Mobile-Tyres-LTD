import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/BrandLogo';
import { SEOHead } from '../../components/SEOHead';
import { ApiError } from '../../services/api';

export function AdminLoginPage() {
  const { admin, checking, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!checking && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign-in failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-brand-charcoal lg:grid-cols-12">
      <SEOHead title="Admin Sign In" noIndex />

      {/* Left Photographic Brand Panel */}
      <div className="relative hidden overflow-hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/hero-mobile-tyre.webp"
          alt="Mr G's Mobile Tyres LTD mobile tyre fitting service"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(150deg, rgba(11,13,18,0.92) 0%, rgba(14,16,21,0.74) 55%, rgba(180,132,0,0.34) 100%)',
          }}
        />
        <div className="relative">
          <BrandLogo dark large />
        </div>
        <div className="relative max-w-md space-y-3 text-white">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-red/50 bg-brand-red/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-red-light">
            Operations &amp; CMS Portal
          </span>
          <h2 className="font-display text-4xl font-extrabold uppercase leading-tight">
            Manage Bookings, Services, Coverage &amp; SEO
          </h2>
          <p className="text-sm leading-relaxed text-slate-200">
            Secure administrator console for Mr G&apos;s Mobile Tyres LTD. All bookings, enquiries, images, and pages persist directly to SQLite.
          </p>
        </div>
        <div className="relative text-xs text-slate-400">
          MR GS MOBILE TYRES LTD • UK Company No. 17252325 • Milford Haven, SA73 3SF
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex flex-col items-center justify-center px-4 py-12 lg:col-span-6 lg:bg-slate-950/60">
        <div className="w-full max-w-md space-y-6">
          <div className="flex justify-center lg:hidden">
            <BrandLogo dark />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white p-8 shadow-card-dark">
            <div className="flex items-center gap-2 text-brand-red">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Secure Administration</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal">
              Admin Dashboard Sign In
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Authorised personnel only. Sign in with your administrator email and password.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin_email" className="label-field">Administrator Email</label>
                <input
                  id="admin_email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@yourdomain.co.uk"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="admin_password" className="label-field">Password</label>
                <input
                  id="admin_password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                <span>{loading ? 'Signing In...' : 'Sign In to Dashboard'}</span>
              </button>
            </form>
          </div>

          <div className="text-center">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
