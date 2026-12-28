-- PromptPulse Database Schema (Supabase / PostgreSQL)
-- Run this entire script in Supabase Dashboard -> SQL Editor -> New Query

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. AI Tools table (dynamic, trend-aware catalog)
create table if not exists public.ai_tools (
  id text primary key,
  name text not null,
  slug text not null unique,
  category_id text not null check (category_id in ('chat', 'coding', 'video', 'image', 'song', 'studying')),
  tagline text not null default '',
  status text not null default 'active' check (status in ('trending', 'new', 'active', 'fading', 'archived')),
  trend_score integer not null default 50 check (trend_score >= 0 and trend_score <= 100),
  accent_color text not null default '#8b5cf6',
  short_code text not null default 'AI',
  website_url text,
  updated_at timestamptz not null default now()
);

-- 3. Prompts table (approved public prompts + pending/rejected community submissions)
create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  task text not null,
  category_id text not null check (category_id in ('chat', 'coding', 'video', 'image', 'song', 'studying')),
  ai_tool_id text references public.ai_tools(id) on delete set null,
  suggested_ai_name text,
  tier text not null default 'Detailed' check (tier in ('Quick', 'Detailed', 'Pro')),
  content text not null,
  tags text[] not null default '{}',
  credit_name text not null default 'PromptPulse Team',
  credit_handle text,
  source text not null default 'community' check (source in ('official', 'community')),
  verified boolean not null default false,
  copies_count integer not null default 0,
  status text not null default 'pending' check (status in ('approved', 'pending', 'rejected')),
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Admin roles table (add your Supabase Auth user UUID here to enable admin actions)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Helper function to check if current user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- Safe RPC for incrementing prompt copy counter from public app
create or replace function public.increment_prompt_copy(target_prompt_id uuid)
returns void
language sql
security definer
as $$
  update public.prompts
  set copies_count = copies_count + 1
  where id = target_prompt_id and status = 'approved';
$$;

-- 5. Enable Row Level Security (RLS)
alter table public.ai_tools enable row level security;
alter table public.prompts enable row level security;
alter table public.admin_users enable row level security;

-- AI Tools policies
create policy "Public can read non-archived AI tools"
  on public.ai_tools for select
  using (status <> 'archived' or public.is_admin());

create policy "Admins can manage AI tools"
  on public.ai_tools for all
  using (public.is_admin())
  with check (public.is_admin());

-- Prompts policies
create policy "Public can read approved prompts"
  on public.prompts for select
  using (status = 'approved' or public.is_admin());

create policy "Anyone can submit pending community prompts"
  on public.prompts for insert
  with check (
    status = 'pending'
    and source = 'community'
    and verified = false
  );

create policy "Admins can update prompts"
  on public.prompts for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete prompts"
  on public.prompts for delete
  using (public.is_admin());

-- Admin users policies
create policy "Admins can read admin list"
  on public.admin_users for select
  using (public.is_admin());

-- Indexes for fast filtering & search
create index if not exists idx_prompts_status on public.prompts(status);
create index if not exists idx_prompts_category on public.prompts(category_id);
create index if not exists idx_prompts_ai_tool on public.prompts(ai_tool_id);
create index if not exists idx_ai_tools_category on public.ai_tools(category_id);
create index if not exists idx_ai_tools_status on public.ai_tools(status);
