export type CategoryId = 'chat' | 'coding' | 'video' | 'image' | 'song' | 'studying';

export type TrendStatus = 'trending' | 'new' | 'active' | 'fading' | 'archived';

export type PromptTier = 'Quick' | 'Detailed' | 'Pro';

export type PromptSource = 'official' | 'community';

export type PromptStatus = 'approved' | 'pending' | 'rejected';

export type AppTab = 'home' | 'explore' | 'submit' | 'saved' | 'more' | 'admin';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortDesc: string;
  accentFrom: string;
  accentTo: string;
  borderTint: string;
  iconName: 'MessageSquare' | 'Code2' | 'Film' | 'Image' | 'Music' | 'GraduationCap';
}

export interface AiTool {
  id: string;
  name: string;
  slug: string;
  categoryId: CategoryId;
  tagline: string;
  status: TrendStatus;
  trendScore: number; // 0 - 100
  accentColor: string;
  shortCode: string; // 2-3 letters for sleek monogram badge
  websiteUrl?: string;
  updatedAt: string;
}

export interface PromptItem {
  id: string;
  title: string;
  task: string;
  categoryId: CategoryId;
  aiToolId: string | null;
  suggestedAiName?: string;
  tier: PromptTier;
  content: string;
  tags: string[];
  creditName: string;
  creditHandle?: string;
  source: PromptSource;
  verified: boolean;
  copiesCount: number;
  status: PromptStatus;
  rejectionReason?: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export interface RecentCopyEntry {
  promptId: string;
  copiedAt: string;
}

export interface CatalogBackup {
  version: number;
  exportedAt: string;
  tools: AiTool[];
  prompts: PromptItem[];
}

export interface SubmitPromptPayload {
  title: string;
  task: string;
  categoryId: CategoryId;
  aiToolId: string | null;
  suggestedAiName?: string;
  tier: PromptTier;
  content: string;
  tags: string[];
  creditName: string;
  creditHandle?: string;
}
