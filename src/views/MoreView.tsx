import { useState } from 'react';
import {
  Cloud,
  Database,
  Download,
  Lock,
  Mail,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function MoreView() {
  const {
    tools,
    approvedPrompts,
    pendingSubmissions,
    isRemoteConnected,
    isAdminUnlocked,
    adminEmail,
    isAuthBusy,
    loginAdmin,
    setActiveTab,
    exportCatalog,
    resetDemoData,
  } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const isAndroidApp =
    typeof navigator !== 'undefined' && navigator.userAgent.includes('PromptPulseAndroid');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const result = await loginAdmin(email, password);
    if (result.ok) {
      setEmail('');
      setPassword('');
    } else if (result.error) {
      setAuthError(result.error);
    }
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Status overview */}
      <section className="surface-card rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white">PromptPulse Status</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Ready for GitHub, web hosting & Google Play Store (Capacitor)
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              isRemoteConnected
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                : 'border-violet-500/30 bg-violet-500/15 text-violet-300'
            }`}
          >
            {isRemoteConnected ? <Cloud className="h-3.5 w-3.5" /> : <Database className="h-3.5 w-3.5" />}
            {isRemoteConnected ? 'Supabase Live' : 'Local Demo'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-center">
            <p className="text-lg font-extrabold text-white">
              {tools.filter((t) => t.status !== 'archived').length}
            </p>
            <p className="text-[11px] text-slate-400">Active AIs</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-center">
            <p className="text-lg font-extrabold text-white">{approvedPrompts.length}</p>
            <p className="text-[11px] text-slate-400">Live Prompts</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-center">
            <p className="text-lg font-extrabold text-rose-300">{pendingSubmissions.length}</p>
            <p className="text-[11px] text-slate-400">Pending Queue</p>
          </div>
        </div>
      </section>

      {/* Admin Panel Unlock */}
      <section className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-500/12 to-[#101422] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Creator Admin Panel</h2>
              <p className="text-xs text-slate-300/80">
                Verify community prompts, credit creators & manage trending AIs
              </p>
            </div>
          </div>
          {pendingSubmissions.length > 0 && (
            <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-xs font-bold text-white">
              {pendingSubmissions.length} new
            </span>
          )}
        </div>

        {isAdminUnlocked ? (
          <div className="space-y-2.5">
            {adminEmail && (
              <p className="text-[11px] text-emerald-300">
                Signed in as <span className="font-semibold">{adminEmail}</span>
              </p>
            )}
            <button
              onClick={() => setActiveTab('admin')}
              className="w-full rounded-2xl bg-violet-500 hover:bg-violet-400 py-2.5 text-sm font-semibold text-white transition"
            >
              Open Admin Panel
            </button>
          </div>
        ) : isRemoteConnected ? (
          <form onSubmit={handleLogin} className="space-y-2.5">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin email address"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            {authError && <p className="text-xs text-rose-300">{authError}</p>}
            <button
              type="submit"
              disabled={isAuthBusy}
              className="w-full rounded-xl bg-violet-500 hover:bg-violet-400 disabled:opacity-50 py-2.5 text-xs font-bold text-white transition"
            >
              {isAuthBusy ? 'Signing in...' : 'Sign In with Supabase Auth'}
            </button>
          </form>
        ) : (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-1.5 text-xs text-amber-100">
            <p className="font-semibold flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-amber-300" />
              Admin login protected — connect Supabase to unlock
            </p>
            <p className="text-[11px] text-amber-200/85 leading-relaxed">
              No hardcoded PIN is stored in this app so nobody can steal it from your public GitHub
              repo. To enable real email & password admin login:
            </p>
            <ol className="list-decimal list-inside text-[11px] text-amber-200/90 space-y-0.5 pt-0.5">
              <li>Create a free project at supabase.com</li>
              <li>Run <code className="rounded bg-black/30 px-1">supabase/schema.sql</code></li>
              <li>Create your user & add its ID to <code className="rounded bg-black/30 px-1">admin_users</code></li>
              <li>Add your keys to <code className="rounded bg-black/30 px-1">.env</code> (or Vercel/Netlify)</li>
            </ol>
          </div>
        )}

        <p className="text-[11px] text-slate-400">
          Verified server-side with Supabase Auth & Row Level Security (
          <code className="rounded bg-slate-800 px-1 py-0.5 text-slate-200">admin_users</code> table).
        </p>
      </section>

      {/* How the Trend Lifecycle Works */}
      <section className="surface-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <TrendingUp className="h-4 w-4 text-orange-400" />
          How Dynamic AI Trends Work
        </div>
        <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
          <p>
            • <span className="font-semibold text-orange-300">Trending / New:</span> Featured right on
            the Home carousel and sorted to the top of every section.
          </p>
          <p>
            • <span className="font-semibold text-emerald-300">Active:</span> Everyday reliable tools
            shown across Explore & Submit forms.
          </p>
          <p>
            • <span className="font-semibold text-amber-300">Fading:</span> Gently tucked away by
            default as hype cools — users can still toggle them on if they need old prompts.
          </p>
          <p>
            • <span className="font-semibold text-slate-400">Archived:</span> Hidden from the public
            app without deleting history or breaking backups.
          </p>
        </div>
      </section>

      {/* Android App Install Banner */}
      <section className="rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/12 to-[#0f1422] p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
            <Smartphone className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white">
              {isAndroidApp ? 'PromptPulse Android App' : 'Get the Android App'}
            </h2>
            <p className="text-xs text-slate-300/85 truncate">
              {isAndroidApp
                ? 'Installed v1.0.0 • Auto-syncing with live updates'
                : 'Install the lightweight APK (189 KB) with offline mode'}
            </p>
          </div>
        </div>
        {!isAndroidApp && (
          <a
            href="./download/"
            className="shrink-0 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition"
          >
            Install APK
          </a>
        )}
      </section>

      {/* Utilities */}
      <section className="surface-card rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-white">Data & Backup</h2>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={exportCatalog}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:border-slate-500 py-2.5 text-xs font-semibold text-white transition"
          >
            <Download className="h-4 w-4 text-sky-400" />
            Export Catalog (JSON)
          </button>

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:border-rose-500/40 py-2.5 text-xs font-semibold text-slate-300 hover:text-rose-300 transition"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Data
            </button>
          ) : (
            <div className="flex flex-1 gap-2">
              <button
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="flex-1 rounded-xl bg-rose-500 hover:bg-rose-400 py-2.5 text-xs font-bold text-white transition"
              >
                Confirm Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
