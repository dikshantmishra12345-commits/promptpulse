import { CategoryMeta, CategoryId } from '../types';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'chat',
    name: 'Chat',
    shortDesc: 'Gemini, ChatGPT, Claude & daily thinking',
    accentFrom: 'from-violet-500/25',
    accentTo: 'to-indigo-500/5',
    borderTint: 'border-violet-500/25',
    iconName: 'MessageSquare',
  },
  {
    id: 'coding',
    name: 'Coding',
    shortDesc: 'Claude Code, Codex, Antigravity & builds',
    accentFrom: 'from-sky-500/25',
    accentTo: 'to-cyan-500/5',
    borderTint: 'border-sky-500/25',
    iconName: 'Code2',
  },
  {
    id: 'video',
    name: 'Video',
    shortDesc: 'Kling, Agnes Video Generator & Veo',
    accentFrom: 'from-rose-500/25',
    accentTo: 'to-orange-500/5',
    borderTint: 'border-rose-500/25',
    iconName: 'Film',
  },
  {
    id: 'image',
    name: 'Image',
    shortDesc: 'Midjourney, Nano Banana & Flux visuals',
    accentFrom: 'from-fuchsia-500/25',
    accentTo: 'to-pink-500/5',
    borderTint: 'border-fuchsia-500/25',
    iconName: 'Image',
  },
  {
    id: 'song',
    name: 'Song',
    shortDesc: 'Suno, Udio, hooks, beats & full lyrics',
    accentFrom: 'from-amber-500/25',
    accentTo: 'to-yellow-500/5',
    borderTint: 'border-amber-500/25',
    iconName: 'Music',
  },
  {
    id: 'studying',
    name: 'Studying',
    shortDesc: 'NotebookLM, Perplexity & exam mastery',
    accentFrom: 'from-emerald-500/25',
    accentTo: 'to-teal-500/5',
    borderTint: 'border-emerald-500/25',
    iconName: 'GraduationCap',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);
