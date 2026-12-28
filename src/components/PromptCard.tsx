import { BadgeCheck, Bookmark, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORY_MAP } from '../data/categories';
import { formatCount } from '../lib/storage';
import { PromptItem } from '../types';
import { ToolAvatar } from './ToolBadge';

const TIER_STYLES: Record<PromptItem['tier'], string> = {
  Quick: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/25',
  Detailed: 'bg-sky-500/12 text-sky-300 border-sky-500/25',
  Pro: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
};

export function PromptCard({ prompt }: { prompt: PromptItem }) {
  const { favorites, toggleFavorite, copyPromptText, setActivePrompt, getToolById } = useApp();
  const [justCopied, setJustCopied] = useState(false);

  const tool = getToolById(prompt.aiToolId);
  const category = CATEGORY_MAP[prompt.categoryId];
  const isSaved = favorites.includes(prompt.id);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await copyPromptText(prompt);
    setJustCopied(true);
    window.setTimeout(() => setJustCopied(false), 1600);
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(prompt.id);
  };

  return (
    <article
      onClick={() => setActivePrompt(prompt)}
      className="surface-card surface-card-hover cursor-pointer rounded-2xl p-4 flex flex-col gap-3 animate-fade-up"
    >
      {/* Top row: AI + Task + Tier */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <ToolAvatar tool={tool} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-100 truncate">
                {tool?.name ?? prompt.suggestedAiName ?? category.name}
              </span>
              <span className="text-[11px] text-slate-500">•</span>
              <span className="text-[11px] text-slate-400 truncate">{prompt.task}</span>
            </div>
            <h3 className="text-sm font-semibold text-white leading-snug line-clamp-1 mt-0.5">
              {prompt.title}
            </h3>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${TIER_STYLES[prompt.tier]}`}
        >
          {prompt.tier}
        </span>
      </div>

      {/* Prompt snippet */}
      <p className="text-xs leading-relaxed text-slate-300/90 line-clamp-3 rounded-xl bg-slate-950/60 border border-slate-800/70 px-3 py-2.5 font-mono">
        {prompt.content}
      </p>

      {/* Footer: Credit + actions */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {prompt.source === 'community' && prompt.verified ? (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          ) : null}
          <span className="text-[11px] text-slate-400 truncate">
            {prompt.source === 'community' ? 'By ' : ''}
            <span className={prompt.source === 'community' ? 'text-slate-200 font-medium' : ''}>
              {prompt.creditName}
            </span>
          </span>
          <span className="text-[11px] text-slate-600">•</span>
          <span className="text-[11px] text-slate-500 shrink-0">{formatCount(prompt.copiesCount)} copies</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save prompt'}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
              isSaved
                ? 'border-violet-500/40 bg-violet-500/20 text-violet-300'
                : 'border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-white hover:border-slate-600'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={handleCopy}
            className={`flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
              justCopied
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-violet-500 hover:bg-violet-400 text-white shadow-sm shadow-violet-500/30'
            }`}
          >
            {justCopied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
