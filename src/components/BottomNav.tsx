import { Bookmark, Compass, Home, Menu, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTab } from '../types';

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'submit', label: 'Submit', icon: PlusCircle },
  { id: 'saved', label: 'Saved', icon: Bookmark },
  { id: 'more', label: 'More', icon: Menu },
];

export function BottomNav() {
  const { activeTab, setActiveTab, favorites, pendingSubmissions } = useApp();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800/80 bg-[#0a0d14]/92 backdrop-blur-xl safe-bottom">
      <div className="mx-auto grid max-w-5xl grid-cols-5 px-2 pt-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id || (id === 'more' && activeTab === 'admin');
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition ${
                isActive ? 'text-violet-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span className="absolute -top-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-violet-400 to-sky-400" />
              )}
              <div className="relative">
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                {id === 'saved' && favorites.length > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500 px-1 text-[9px] font-bold text-white">
                    {favorites.length > 9 ? '9+' : favorites.length}
                  </span>
                )}
                {id === 'more' && pendingSubmissions.length > 0 && (
                  <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </div>
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
