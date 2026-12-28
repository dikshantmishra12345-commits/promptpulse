import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Bookmark, Check, Copy, Share2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_MAP } from '../data/categories';
import {
  applyPlaceholders,
  copyToClipboard,
  extractPlaceholders,
  formatCount,
  formatRelativeDate,
} from '../lib/storage';
import { ToolAvatar, TrendStatusPill } from './ToolBadge';

export function PromptDetailModal() {
  const {
    activePrompt,
    setActivePrompt,
    approvedPrompts,
    favorites,
    toggleFavorite,
    copyPromptText,
    getToolById,
    showToast,
  } = useApp();

  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  const [justCopied, setJustCopied] = useState(false);

  useEffect(() => {
    setPlaceholderValues({});
    setJustCopied(false);
  }, [activePrompt?.id]);

  useEffect(() => {
    if (!activePrompt) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePrompt(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePrompt, setActivePrompt]);

  const placeholders = useMemo(
    () => (activePrompt ? extractPlaceholders(activePrompt.content) : []),
    [activePrompt]
  );

  const resolvedPrompt = useMemo(
    () => (activePrompt ? applyPlaceholders(activePrompt.content, placeholderValues) : ''),
    [activePrompt, placeholderValues]
  );

  // Other prompt variations for the same AI (prioritizing same task)
  const relatedPrompts = useMemo(() => {
    if (!activePrompt) return [];
    const sameAi = approvedPrompts.filter(
      (p) => p.id !== activePrompt.id && p.aiToolId === activePrompt.aiToolId
    );
    const sameTaskFirst = sameAi.sort((a, b) => {
      const aMatch = a.task === activePrompt.task ? 1 : 0;
      const bMatch = b.task === activePrompt.task ? 1 : 0;
      return bMatch - aMatch || b.copiesCount - a.copiesCount;
    });
    return sameTaskFirst.slice(0, 4);
  }, [activePrompt, approvedPrompts]);

  if (!activePrompt) return null;

  const tool = getToolById(activePrompt.aiToolId);
  const category = CATEGORY_MAP[activePrompt.categoryId];
  const isSaved = favorites.includes(activePrompt.id);
  const hasCustomValues = Object.values(placeholderValues).some((v) => v.trim().length > 0);

  const handleCopy = async () => {
    await copyPromptText(activePrompt, resolvedPrompt);
    setJustCopied(true);
    window.setTimeout(() => setJustCopied(false), 1800);
  };

  const handleShare = async () => {
    const shareText = `${activePrompt.title} (${tool?.name ?? category.name})\n\n${resolvedPrompt}\n\n— Credited to ${activePrompt.creditName} via PromptPulse`;
    if (navigator.share) {
      try {
        await navigator.share({ title: activePrompt.title, text: shareText });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    const ok = await copyToClipboard(shareText);
    if (ok) showToast('Share text copied to clipboard!');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={() => setActivePrompt(null)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-slate-700/70 bg-[#0f131f] shadow-2xl"
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800/80 bg-[#0f131f]/95 backdrop-blur-md px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <ToolAvatar tool={tool} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-200">
                  {tool?.name ?? activePrompt.suggestedAiName ?? category.name}
                </span>
                {tool && <TrendStatusPill status={tool.status} />}
              </div>
              <p className="text-[11px] text-slate-400">
                {category.name} • {activePrompt.task} • {activePrompt.tier}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActivePrompt(null)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-900 text-slate-400 hover:text-white transition"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5">
          <div>
            <h2 className="text-lg font-bold text-white leading-snug">{activePrompt.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {activePrompt.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300"
                >
                  #{tag}
                </span>
              ))}
              <span className="text-[11px] text-slate-500 ml-1">
                {formatCount(activePrompt.copiesCount)} copies • {formatRelativeDate(activePrompt.createdAt)}
              </span>
            </div>
          </div>

          {/* Interactive quick-fill inputs */}
          {placeholders.length > 0 && (
            <div className="rounded-2xl border border-violet-500/25 bg-violet-500/[0.06] p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Quick-Fill Variables (Optional)
                </span>
                {hasCustomValues && (
                  <button
                    onClick={() => setPlaceholderValues({})}
                    className="text-[11px] text-violet-300 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {placeholders.map((key) => (
                  <label key={key} className="block">
                    <span className="mb-1 block text-[11px] font-medium text-slate-300">
                      {key}
                    </span>
                    <input
                      type="text"
                      value={placeholderValues[key] ?? ''}
                      onChange={(e) =>
                        setPlaceholderValues((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      placeholder={`Enter ${key}...`}
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Full prompt text */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                {hasCustomValues ? 'Customized Prompt Ready to Copy' : 'Prompt Template'}
              </span>
              <span className="text-[11px] text-slate-500">{resolvedPrompt.length} chars</span>
            </div>
            <pre className="whitespace-pre-wrap break-words rounded-2xl border border-slate-800 bg-[#080a0f] p-4 font-mono text-xs leading-relaxed text-slate-100">
              {resolvedPrompt}
            </pre>
          </div>

          {/* Creator Credit */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500/30 to-violet-500/30 text-xs font-bold text-white">
                {activePrompt.creditName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-semibold text-white truncate">
                    {activePrompt.creditName}
                  </span>
                  {activePrompt.verified && (
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  )}
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {activePrompt.source === 'community'
                    ? `Community Verified${activePrompt.creditHandle ? ` • ${activePrompt.creditHandle}` : ''}`
                    : 'Official PromptPulse Team'}
                </p>
              </div>
            </div>
          </div>

          {/* Related variations for same AI */}
          {relatedPrompts.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                More prompts for {tool?.name ?? category.name}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {relatedPrompts.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActivePrompt(item)}
                    className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-left hover:border-violet-500/40 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase text-violet-300">
                        {item.tier}
                      </span>
                      <span className="text-[10px] text-slate-500">{item.task}</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-200 line-clamp-1">
                      {item.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-2 pt-1 safe-bottom">
            <button
              onClick={handleCopy}
              className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition ${
                justCopied
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-gradient-to-r from-violet-500 to-sky-500 text-white hover:opacity-95 shadow-lg shadow-violet-500/25'
              }`}
            >
              {justCopied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  {hasCustomValues ? 'Copy Customized Prompt' : 'Copy Prompt'}
                </>
              )}
            </button>

            <button
              onClick={() => toggleFavorite(activePrompt.id)}
              aria-label="Save"
              className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition ${
                isSaved
                  ? 'border-violet-500/50 bg-violet-500/20 text-violet-300'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={handleShare}
              aria-label="Share"
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white transition"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
