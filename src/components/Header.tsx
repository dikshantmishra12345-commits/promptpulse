import { ShieldCheck, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Header() {
  const { activeTab, setActiveTab, isRemoteConnected, isAdminUnlocked, pendingSubmissions } = useApp();

  const subtitleMap = {
    home: 'Discover prompts for trending AIs',
    explore: 'Filter by section, AI, task & tier',
    submit: 'Share a prompt & earn creator credit',
    saved: 'Your bookmarked & recent prompts',
    more: 'Settings, sync status & admin tools',
    admin: 'Moderate queue & manage AI trends',
  } as const;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-[#090b10]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-sky-500 to-emerald-400 p-[1px] shadow-lg shadow-violet-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#111524]">
              <Zap className="h-4 w-4 text-violet-300 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white">PromptPulse</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider border ${
                  isRemoteConnected
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                }`}
              >
                {isRemoteConnected ? 'Live' : 'Demo'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">{subtitleMap[activeTab]}</p>
          </div>
        </button>

        <button
          onClick={() => setActiveTab(isAdminUnlocked ? 'admin' : 'more')}
          className={`relative flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
            activeTab === 'admin'
              ? 'border-violet-500/50 bg-violet-500/20 text-violet-200'
              : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{isAdminUnlocked ? 'Admin Panel' : 'Admin'}</span>
          {pendingSubmissions.length > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {pendingSubmissions.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
