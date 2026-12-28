import { useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { PromptCard } from '../components/PromptCard';
import { TrendStatusPill } from '../components/ToolBadge';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/categories';
import { PromptTier } from '../types';

type SortMode = 'popular' | 'newest' | 'community';

export function ExploreView() {
  const {
    tools,
    approvedPrompts,
    exploreCategory,
    setExploreCategory,
    exploreToolId,
    setExploreToolId,
    getToolById,
  } = useApp();

  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<PromptTier | 'all'>('all');
  const [taskFilter, setTaskFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [showFading, setShowFading] = useState(false);

  const visibleTools = useMemo(() => {
    return tools
      .filter((t) => {
        if (t.status === 'archived') return false;
        if (!showFading && t.status === 'fading') return false;
        if (exploreCategory !== 'all' && t.categoryId !== exploreCategory) return false;
        return true;
      })
      .sort((a, b) => b.trendScore - a.trendScore);
  }, [tools, exploreCategory, showFading]);

  const availableTasks = useMemo(() => {
    const set = new Set<string>();
    approvedPrompts.forEach((p) => {
      if (exploreCategory !== 'all' && p.categoryId !== exploreCategory) return;
      if (exploreToolId !== 'all' && p.aiToolId !== exploreToolId) return;
      set.add(p.task);
    });
    return Array.from(set).sort();
  }, [approvedPrompts, exploreCategory, exploreToolId]);

  const filteredPrompts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = approvedPrompts.filter((p) => {
      const tool = getToolById(p.aiToolId);
      if (tool?.status === 'archived') return false;
      if (!showFading && tool?.status === 'fading' && exploreToolId !== p.aiToolId) return false;
      if (exploreCategory !== 'all' && p.categoryId !== exploreCategory) return false;
      if (exploreToolId !== 'all' && p.aiToolId !== exploreToolId) return false;
      if (tierFilter !== 'all' && p.tier !== tierFilter) return false;
      if (taskFilter !== 'all' && p.task !== taskFilter) return false;
      if (sortMode === 'community' && p.source !== 'community') return false;

      if (q) {
        const hay = `${p.title} ${p.task} ${p.content} ${p.creditName} ${p.tags.join(' ')} ${
          tool?.name ?? p.suggestedAiName ?? ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'newest') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return [...list].sort((a, b) => b.copiesCount - a.copiesCount);
  }, [
    approvedPrompts,
    exploreCategory,
    exploreToolId,
    tierFilter,
    taskFilter,
    sortMode,
    showFading,
    query,
    getToolById,
  ]);

  const fadingCount = useMemo(
    () =>
      tools.filter(
        (t) => t.status === 'fading' && (exploreCategory === 'all' || t.categoryId === exploreCategory)
      ).length,
    [tools, exploreCategory]
  );

  const selectedTool = exploreToolId !== 'all' ? getToolById(exploreToolId) : undefined;

  const clearFilters = () => {
    setQuery('');
    setExploreCategory('all');
    setExploreToolId('all');
    setTierFilter('all');
    setTaskFilter('all');
    setSortMode('popular');
  };

  const hasFilters =
    query ||
    exploreCategory !== 'all' ||
    exploreToolId !== 'all' ||
    tierFilter !== 'all' ||
    taskFilter !== 'all' ||
    sortMode !== 'popular';

  return (
    <div className="space-y-4 pb-6">
      {/* Search bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search AI (Kling, Codex, Gemini), task, or keyword..."
          className="w-full rounded-2xl border border-slate-700/80 bg-[#0f131f] py-3 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          onClick={() => {
            setExploreCategory('all');
            setExploreToolId('all');
            setTaskFilter('all');
          }}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            exploreCategory === 'all'
              ? 'border-violet-400/60 bg-violet-500/20 text-violet-200'
              : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
          }`}
        >
          All Sections
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setExploreCategory(cat.id);
              setExploreToolId('all');
              setTaskFilter('all');
            }}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              exploreCategory === cat.id
                ? 'border-violet-400/60 bg-violet-500/20 text-violet-200'
                : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* AI Tool filter chips */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 flex items-center gap-1.5">
            <Filter className="h-3 w-3" />
            AI Tools
          </span>
          {fadingCount > 0 && (
            <button
              onClick={() => setShowFading((v) => !v)}
              className="text-[11px] font-medium text-amber-300/90 hover:text-amber-200"
            >
              {showFading ? 'Hide fading AIs' : `Show ${fadingCount} fading AI`}
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            onClick={() => {
              setExploreToolId('all');
              setTaskFilter('all');
            }}
            className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              exploreToolId === 'all'
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
            }`}
          >
            All AIs
          </button>
          {visibleTools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                setExploreToolId(tool.id);
                setTaskFilter('all');
              }}
              className={`shrink-0 flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                exploreToolId === tool.id
                  ? 'border-sky-400/50 bg-sky-500/20 text-white'
                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: tool.accentColor }}
              />
              {tool.name}
            </button>
          ))}
        </div>
      </div>

      {/* Selected AI quick info banner */}
      {selectedTool && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-white">{selectedTool.name}</h3>
              <TrendStatusPill status={selectedTool.status} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5 truncate">{selectedTool.tagline}</p>
          </div>
          <span className="shrink-0 rounded-xl bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
            Trend {selectedTool.trendScore}
          </span>
        </div>
      )}

      {/* Tier + Task + Sort bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800/70 bg-slate-950/60 p-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'Quick', 'Detailed', 'Pro'] as const).map((tier) => (
            <button
              key={tier}
              onClick={() => setTierFilter(tier)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                tierFilter === tier
                  ? 'bg-violet-500 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {tier === 'all' ? 'All Tiers' : tier}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {availableTasks.length > 0 && (
            <select
              value={taskFilter}
              onChange={(e) => setTaskFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200 focus:border-violet-400 focus:outline-none"
            >
              <option value="all">All Tasks</option>
              {availableTasks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-1">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200 focus:border-violet-400 focus:outline-none"
            >
              <option value="popular">Most Copied</option>
              <option value="newest">Newest</option>
              <option value="community">Community Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Result header */}
      <div className="flex items-center justify-between px-0.5">
        <p className="text-xs text-slate-400">
          Showing <span className="font-semibold text-white">{filteredPrompts.length}</span>{' '}
          {filteredPrompts.length === 1 ? 'prompt' : 'prompts'}
        </p>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="text-xs font-medium text-violet-300 hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Results grid */}
      {filteredPrompts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredPrompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      ) : (
        <div className="surface-card rounded-3xl p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-white">No matching prompts found</p>
          <p className="text-xs text-slate-400">
            Try clearing a filter or submit a new prompt for this AI and get credited!
          </p>
          <button
            onClick={clearFilters}
            className="mt-2 rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
