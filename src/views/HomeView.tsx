import { ArrowRight, BadgeCheck, Flame, PlusCircle, Search, Sparkles, TrendingUp } from 'lucide-react';
import { useMemo } from 'react';
import { CategoryIcon } from '../components/CategoryIcon';
import { PromptCard } from '../components/PromptCard';
import { ToolAvatar, TrendStatusPill } from '../components/ToolBadge';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';

export function HomeView() {
  const { tools, approvedPrompts, openExploreFor, setActiveTab } = useApp();

  const trendingTools = useMemo(
    () =>
      tools
        .filter((t) => t.status === 'trending' || t.status === 'new')
        .sort((a, b) => b.trendScore - a.trendScore),
    [tools]
  );

  const topPrompts = useMemo(
    () => [...approvedPrompts].sort((a, b) => b.copiesCount - a.copiesCount).slice(0, 4),
    [approvedPrompts]
  );

  const communityPrompts = useMemo(
    () =>
      approvedPrompts
        .filter((p) => p.source === 'community' && p.verified)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 2),
    [approvedPrompts]
  );

  const activeAiCount = useMemo(
    () => tools.filter((t) => t.status !== 'archived' && t.status !== 'fading').length,
    [tools]
  );

  return (
    <div className="space-y-7 pb-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#191433] via-[#0f1320] to-[#0b171b] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-14 left-12 h-40 w-40 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-[11px] font-medium text-violet-200">
            <Sparkles className="h-3.5 w-3.5" />
            Live AI Trend Library • {activeAiCount} active AIs • {approvedPrompts.length} prompts
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Multiple prompts for{' '}
              <span className="bg-gradient-to-r from-violet-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                every AI & task
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300/90 leading-relaxed">
              Copy battle-tested Quick, Detailed & Pro prompts across Chat, Coding, Video, Image,
              Song, and Studying — updated as AI trends rise and fade.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              onClick={() => openExploreFor('all')}
              className="flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-2xl border border-slate-700/90 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-300 hover:border-violet-400/50 hover:text-white transition"
            >
              <Search className="h-4 w-4 text-violet-300" />
              Search prompts or AIs...
            </button>

            <button
              onClick={() => setActiveTab('submit')}
              className="flex items-center gap-1.5 rounded-2xl bg-violet-500 hover:bg-violet-400 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition"
            >
              <PlusCircle className="h-4 w-4" />
              Submit Prompt
            </button>
          </div>
        </div>
      </section>

      {/* Trending & New AIs Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Flame className="h-4 w-4 text-orange-400" />
            Trending & New Right Now
          </h2>
          <button
            onClick={() => openExploreFor('all')}
            className="flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {trendingTools.map((tool) => {
            const count = approvedPrompts.filter((p) => p.aiToolId === tool.id).length;
            return (
              <button
                key={tool.id}
                onClick={() => openExploreFor(tool.categoryId, tool.id)}
                className="surface-card surface-card-hover shrink-0 w-[205px] rounded-2xl p-3.5 text-left space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <ToolAvatar tool={tool} size="md" />
                  <TrendStatusPill status={tool.status} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white truncate">{tool.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {CATEGORY_MAP[tool.categoryId].name} • {count} {count === 1 ? 'prompt' : 'prompts'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${tool.trendScore}%`,
                        backgroundColor: tool.accentColor,
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400">{tool.trendScore}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6 Main Sections Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-bold text-white">Browse by Section</h2>
          <span className="text-[11px] text-slate-400">6 categories</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => {
            const catTools = tools.filter(
              (t) => t.categoryId === cat.id && t.status !== 'archived' && t.status !== 'fading'
            );
            const promptCount = approvedPrompts.filter((p) => p.categoryId === cat.id).length;

            return (
              <button
                key={cat.id}
                onClick={() => openExploreFor(cat.id, 'all')}
                className={`group relative overflow-hidden rounded-2xl border ${cat.borderTint} bg-gradient-to-br ${cat.accentFrom} ${cat.accentTo} bg-[#0f131f] p-4 text-left transition hover:-translate-y-0.5 hover:border-white/25`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white backdrop-blur-sm">
                    <CategoryIcon name={cat.iconName} className="h-4.5 w-4.5" />
                  </div>
                  <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                    {promptCount} prompts
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-bold text-white">{cat.name}</h3>
                <p className="mt-1 text-[11px] text-slate-300/80 line-clamp-2 leading-snug">
                  {catTools.map((t) => t.name).slice(0, 3).join(', ')}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Most Copied Prompts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            Most Copied Prompts
          </h2>
          <button
            onClick={() => openExploreFor('all')}
            className="flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
          >
            See more
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {topPrompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      </section>

      {/* Community Verified Spotlight */}
      {communityPrompts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <BadgeCheck className="h-4 w-4 text-sky-400" />
              Verified Community Gems
            </h2>
            <button
              onClick={() => setActiveTab('submit')}
              className="text-xs font-medium text-sky-300 hover:text-sky-200"
            >
              Get credited →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {communityPrompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
