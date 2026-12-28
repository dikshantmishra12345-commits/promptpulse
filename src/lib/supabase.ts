import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AiTool, PromptItem } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

interface DbAiTool {
  id: string;
  name: string;
  slug: string;
  category_id: AiTool['categoryId'];
  tagline: string;
  status: AiTool['status'];
  trend_score: number;
  accent_color: string;
  short_code: string;
  website_url: string | null;
  updated_at: string;
}

interface DbPrompt {
  id: string;
  title: string;
  task: string;
  category_id: PromptItem['categoryId'];
  ai_tool_id: string | null;
  suggested_ai_name: string | null;
  tier: PromptItem['tier'];
  content: string;
  tags: string[];
  credit_name: string;
  credit_handle: string | null;
  source: PromptItem['source'];
  verified: boolean;
  copies_count: number;
  status: PromptItem['status'];
  rejection_reason: string | null;
  created_at: string;
}

export function mapDbTool(row: DbAiTool): AiTool {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    categoryId: row.category_id,
    tagline: row.tagline,
    status: row.status,
    trendScore: row.trend_score,
    accentColor: row.accent_color,
    shortCode: row.short_code,
    websiteUrl: row.website_url ?? undefined,
    updatedAt: row.updated_at,
  };
}

export function mapToolToDb(tool: AiTool): DbAiTool {
  return {
    id: tool.id,
    name: tool.name,
    slug: tool.slug,
    category_id: tool.categoryId,
    tagline: tool.tagline,
    status: tool.status,
    trend_score: tool.trendScore,
    accent_color: tool.accentColor,
    short_code: tool.shortCode,
    website_url: tool.websiteUrl ?? null,
    updated_at: tool.updatedAt,
  };
}

export function mapDbPrompt(row: DbPrompt): PromptItem {
  return {
    id: row.id,
    title: row.title,
    task: row.task,
    categoryId: row.category_id,
    aiToolId: row.ai_tool_id,
    suggestedAiName: row.suggested_ai_name ?? undefined,
    tier: row.tier,
    content: row.content,
    tags: row.tags ?? [],
    creditName: row.credit_name,
    creditHandle: row.credit_handle ?? undefined,
    source: row.source,
    verified: row.verified,
    copiesCount: row.copies_count,
    status: row.status,
    rejectionReason: row.rejection_reason ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapPromptToDb(prompt: PromptItem): DbPrompt {
  return {
    id: prompt.id,
    title: prompt.title,
    task: prompt.task,
    category_id: prompt.categoryId,
    ai_tool_id: prompt.aiToolId,
    suggested_ai_name: prompt.suggestedAiName ?? null,
    tier: prompt.tier,
    content: prompt.content,
    tags: prompt.tags,
    credit_name: prompt.creditName,
    credit_handle: prompt.creditHandle ?? null,
    source: prompt.source,
    verified: prompt.verified,
    copies_count: prompt.copiesCount,
    status: prompt.status,
    rejection_reason: prompt.rejectionReason ?? null,
    created_at: prompt.createdAt,
  };
}
