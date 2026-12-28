import { Archive, Flame, Sparkles, TrendingDown, CheckCircle2 } from 'lucide-react';
import { AiTool, TrendStatus } from '../types';

export function TrendStatusPill({ status }: { status: TrendStatus }) {
  switch (status) {
    case 'trending':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 border border-orange-500/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-orange-300">
          <Flame className="w-2.5 h-2.5" />
          Trending
        </span>
      );
    case 'new':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-300">
          <Sparkles className="w-2.5 h-2.5" />
          New
        </span>
      );
    case 'active':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
          <CheckCircle2 className="w-2.5 h-2.5" />
          Active
        </span>
      );
    case 'fading':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
          <TrendingDown className="w-2.5 h-2.5" />
          Fading
        </span>
      );
    case 'archived':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 border border-slate-500/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          <Archive className="w-2.5 h-2.5" />
          Archived
        </span>
      );
  }
}

export function ToolAvatar({
  tool,
  size = 'md',
}: {
  tool?: Pick<AiTool, 'shortCode' | 'accentColor' | 'name'>;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'sm'
      ? 'w-7 h-7 text-[10px] rounded-lg'
      : size === 'lg'
        ? 'w-11 h-11 text-sm rounded-2xl'
        : 'w-9 h-9 text-xs rounded-xl';

  const color = tool?.accentColor ?? '#8b5cf6';
  const code = tool?.shortCode ?? 'AI';

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center font-bold tracking-tight border border-white/10 shadow-inner`}
      style={{
        background: `linear-gradient(135deg, ${color}33 0%, ${color}12 100%)`,
        color: color,
      }}
      title={tool?.name ?? 'AI Tool'}
    >
      {code}
    </div>
  );
}
