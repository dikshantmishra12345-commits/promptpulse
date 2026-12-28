import { useMemo, useState } from 'react';
import { Bookmark, Clock } from 'lucide-react';
import { PromptCard } from '../components/PromptCard';
import { useApp } from '../context/AppContext';

export function SavedView() {
  const { prompts, favorites, recentCopies, openExploreFor } = useApp();
  const [section, setSection] = useState<'favorites' | 'recent'>('favorites');

  const savedPrompts = useMemo(
    () =>
      favorites
        .map((id) => prompts.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [favorites, prompts]
  );

  const recentPrompts = useMemo(
    () =>
      recentCopies
        .map((entry) => prompts.find((p) => p.id === entry.promptId))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [recentCopies, prompts]
  );

  const list = section === 'favorites' ? savedPrompts : recentPrompts;

  return (
    <div className="space-y-4 pb-6">
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-950/70 p-1.5">
        <button
          onClick={() => setSection('favorites')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
            section === 'favorites'
              ? 'bg-violet-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          Favorites ({savedPrompts.length})
        </button>
        <button
          onClick={() => setSection('recent')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
            section === 'recent'
              ? 'bg-violet-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          Recently Copied ({recentPrompts.length})
        </button>
      </div>

      {list.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {list.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      ) : (
        <div className="surface-card rounded-3xl p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-400">
            {section === 'favorites' ? (
              <Bookmark className="h-5 w-5" />
            ) : (
              <Clock className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              {section === 'favorites' ? 'No saved prompts yet' : 'No copied prompts yet'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {section === 'favorites'
                ? 'Tap the bookmark icon on any prompt card to keep it handy offline.'
                : 'Any prompt you copy appears here automatically for quick reuse.'}
            </p>
          </div>
          <button
            onClick={() => openExploreFor('all')}
            className="rounded-xl bg-violet-500 hover:bg-violet-400 px-4 py-2 text-xs font-semibold text-white transition"
          >
            Explore Prompts
          </button>
        </div>
      )}
    </div>
  );
}
