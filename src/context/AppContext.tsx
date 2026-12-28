import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  AiTool,
  AppTab,
  CatalogBackup,
  CategoryId,
  PromptItem,
  RecentCopyEntry,
  SubmitPromptPayload,
  ToastMessage,
  TrendStatus,
} from '../types';
import { SEED_TOOLS } from '../data/seedTools';
import { SEED_PROMPTS } from '../data/seedPrompts';
import {
  copyToClipboard,
  downloadCatalogJson,
  generateId,
  generateUuid,
  isUuid,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '../lib/storage';
import {
  isSupabaseConfigured,
  mapDbPrompt,
  mapDbTool,
  mapPromptToDb,
  mapToolToDb,
  supabase,
} from '../lib/supabase';

interface AppContextValue {
  // Navigation & filters
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  exploreCategory: CategoryId | 'all';
  setExploreCategory: (cat: CategoryId | 'all') => void;
  exploreToolId: string | 'all';
  setExploreToolId: (toolId: string | 'all') => void;
  openExploreFor: (category: CategoryId | 'all', toolId?: string | 'all') => void;

  // Data
  tools: AiTool[];
  prompts: PromptItem[];
  approvedPrompts: PromptItem[];
  pendingSubmissions: PromptItem[];
  favorites: string[];
  recentCopies: RecentCopyEntry[];
  mySubmissionIds: string[];
  isRemoteConnected: boolean;
  isLoading: boolean;

  // Modal
  activePrompt: PromptItem | null;
  setActivePrompt: (prompt: PromptItem | null) => void;

  // User Actions
  toggleFavorite: (promptId: string) => void;
  copyPromptText: (prompt: PromptItem, resolvedText?: string) => Promise<void>;
  submitCommunityPrompt: (payload: SubmitPromptPayload) => Promise<PromptItem>;
  getToolById: (id: string | null) => AiTool | undefined;

  // Admin (Supabase Auth — no hardcoded PIN)
  isAdminUnlocked: boolean;
  adminEmail: string | null;
  isAuthBusy: boolean;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  lockAdmin: () => Promise<void>;
  approveSubmission: (id: string, updates?: Partial<PromptItem>) => Promise<void>;
  rejectSubmission: (id: string, reason: string) => Promise<void>;
  createOfficialPrompt: (prompt: Omit<PromptItem, 'id' | 'copiesCount' | 'createdAt' | 'status'>) => Promise<void>;
  updatePrompt: (id: string, updates: Partial<PromptItem>) => Promise<void>;
  deletePrompt: (id: string) => Promise<void>;
  saveTool: (tool: AiTool) => Promise<void>;
  updateToolStatus: (id: string, status: TrendStatus, trendScore?: number) => Promise<void>;
  deleteTool: (id: string) => Promise<void>;
  exportCatalog: () => void;
  importCatalog: (rawJson: string) => { ok: boolean; message: string };
  syncStarterToSupabase: () => Promise<void>;
  resetDemoData: () => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [exploreCategory, setExploreCategory] = useState<CategoryId | 'all'>('all');
  const [exploreToolId, setExploreToolId] = useState<string | 'all'>('all');
  const [activePrompt, setActivePrompt] = useState<PromptItem | null>(null);

  const [tools, setTools] = useState<AiTool[]>(() => readStorage(STORAGE_KEYS.tools, SEED_TOOLS));
  const [prompts, setPrompts] = useState<PromptItem[]>(() => readStorage(STORAGE_KEYS.prompts, SEED_PROMPTS));
  const [favorites, setFavorites] = useState<string[]>(() => readStorage(STORAGE_KEYS.favorites, []));
  const [recentCopies, setRecentCopies] = useState<RecentCopyEntry[]>(() =>
    readStorage(STORAGE_KEYS.recent, [])
  );
  const [mySubmissionIds, setMySubmissionIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.mySubmissions, [])
  );
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [isAuthBusy, setIsAuthBusy] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const syncFromSupabase = useCallback(async () => {
    if (!supabase) return;
    try {
      const [{ data: toolRows, error: toolErr }, { data: promptRows, error: promptErr }] =
        await Promise.all([
          supabase.from('ai_tools').select('*').order('trend_score', { ascending: false }),
          supabase.from('prompts').select('*').order('created_at', { ascending: false }),
        ]);
      if (!toolErr && toolRows && toolRows.length > 0) {
        setTools(toolRows.map(mapDbTool));
      }
      if (!promptErr && promptRows && promptRows.length > 0) {
        setPrompts(promptRows.map(mapDbPrompt));
      }
    } catch {
      // Keep local cache if offline
    }
  }, []);

  const checkIsAdminUser = useCallback(async (userId: string): Promise<boolean> => {
    if (!supabase) return false;
    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();
    return !error && Boolean(data?.user_id);
  }, []);

  // Optional Supabase initial sync & real auth session restore
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;

    (async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!cancelled && session?.user) {
          const isAdmin = await checkIsAdminUser(session.user.id);
          if (!cancelled) {
            setIsAdminUnlocked(isAdmin);
            setAdminEmail(isAdmin ? (session.user.email ?? null) : null);
          }
        }

        await syncFromSupabase();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        setIsAdminUnlocked(false);
        setAdminEmail(null);
        return;
      }
      const isAdmin = await checkIsAdminUser(session.user.id);
      if (isAdmin) {
        setIsAdminUnlocked(true);
        setAdminEmail(session.user.email ?? null);
        await syncFromSupabase();
      } else {
        setIsAdminUnlocked(false);
        setAdminEmail(null);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [checkIsAdminUser, syncFromSupabase]);

  // Persist local state
  useEffect(() => writeStorage(STORAGE_KEYS.tools, tools), [tools]);
  useEffect(() => writeStorage(STORAGE_KEYS.prompts, prompts), [prompts]);
  useEffect(() => writeStorage(STORAGE_KEYS.favorites, favorites), [favorites]);
  useEffect(() => writeStorage(STORAGE_KEYS.recent, recentCopies), [recentCopies]);
  useEffect(() => writeStorage(STORAGE_KEYS.mySubmissions, mySubmissionIds), [mySubmissionIds]);

  const approvedPrompts = prompts.filter((p) => p.status === 'approved');
  const pendingSubmissions = prompts.filter((p) => p.status === 'pending');

  const getToolById = useCallback(
    (id: string | null) => {
      if (!id) return undefined;
      return tools.find((t) => t.id === id);
    },
    [tools]
  );

  const openExploreFor = useCallback((category: CategoryId | 'all', toolId: string | 'all' = 'all') => {
    setExploreCategory(category);
    setExploreToolId(toolId);
    setActiveTab('explore');
  }, []);

  const toggleFavorite = useCallback(
    (promptId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(promptId);
        if (exists) {
          showToast('Removed from Saved', 'info');
          return prev.filter((id) => id !== promptId);
        }
        showToast('Saved to Favorites');
        return [promptId, ...prev];
      });
    },
    [showToast]
  );

  const copyPromptText = useCallback(
    async (prompt: PromptItem, resolvedText?: string) => {
      const textToCopy = resolvedText ?? prompt.content;
      const ok = await copyToClipboard(textToCopy);
      if (ok) {
        showToast('Prompt copied — ready to paste!');
      } else {
        showToast('Could not copy automatically. Select text to copy.', 'error');
      }

      setPrompts((prev) =>
        prev.map((p) => (p.id === prompt.id ? { ...p, copiesCount: p.copiesCount + 1 } : p))
      );
      setActivePrompt((prev) =>
        prev && prev.id === prompt.id ? { ...prev, copiesCount: prev.copiesCount + 1 } : prev
      );
      setRecentCopies((prev) => {
        const filtered = prev.filter((r) => r.promptId !== prompt.id);
        return [{ promptId: prompt.id, copiedAt: new Date().toISOString() }, ...filtered].slice(0, 20);
      });

      if (supabase && isUuid(prompt.id)) {
        try {
          await supabase.rpc('increment_prompt_copy', { target_prompt_id: prompt.id });
        } catch {
          // Non-fatal
        }
      }
    },
    [showToast]
  );

  const submitCommunityPrompt = useCallback(
    async (payload: SubmitPromptPayload): Promise<PromptItem> => {
      const newPrompt: PromptItem = {
        id: generateUuid(),
        title: payload.title.trim(),
        task: payload.task.trim(),
        categoryId: payload.categoryId,
        aiToolId: payload.aiToolId,
        suggestedAiName: payload.suggestedAiName?.trim() || undefined,
        tier: payload.tier,
        content: payload.content.trim(),
        tags: payload.tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
        creditName: payload.creditName.trim(),
        creditHandle: payload.creditHandle?.trim() || undefined,
        source: 'community',
        verified: false,
        copiesCount: 0,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      setPrompts((prev) => [newPrompt, ...prev]);
      setMySubmissionIds((prev) => [newPrompt.id, ...prev]);

      if (supabase) {
        try {
          await supabase.from('prompts').insert({
            id: newPrompt.id,
            title: newPrompt.title,
            task: newPrompt.task,
            category_id: newPrompt.categoryId,
            ai_tool_id: newPrompt.aiToolId,
            suggested_ai_name: newPrompt.suggestedAiName ?? null,
            tier: newPrompt.tier,
            content: newPrompt.content,
            tags: newPrompt.tags,
            credit_name: newPrompt.creditName,
            credit_handle: newPrompt.creditHandle ?? null,
            source: 'community',
            verified: false,
            status: 'pending',
          });
        } catch {
          showToast('Saved locally — sync to Supabase failed', 'info');
        }
      }

      showToast('Submitted for review! Credit added once approved.');
      return newPrompt;
    },
    [showToast]
  );

  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase) {
        return {
          ok: false,
          error: 'Connect Supabase first (.env keys) to enable secure admin login.',
        };
      }
      const cleanEmail = email.trim();
      if (!cleanEmail || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }

      setIsAuthBusy(true);
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error || !data.user) {
          const msg = error?.message || 'Invalid email or password.';
          showToast(msg, 'error');
          return { ok: false, error: msg };
        }

        const isAdmin = await checkIsAdminUser(data.user.id);
        if (!isAdmin) {
          await supabase.auth.signOut();
          const msg = 'This account is not listed in the admin_users table.';
          showToast(msg, 'error');
          return { ok: false, error: msg };
        }

        setIsAdminUnlocked(true);
        setAdminEmail(data.user.email ?? cleanEmail);
        await syncFromSupabase();
        setActiveTab('admin');
        showToast('Signed in to Admin Panel');
        return { ok: true };
      } catch {
        const msg = 'Could not reach Supabase Auth. Check your connection.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      } finally {
        setIsAuthBusy(false);
      }
    },
    [checkIsAdminUser, showToast, syncFromSupabase]
  );

  const lockAdmin = useCallback(async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore sign-out errors offline
      }
    }
    setIsAdminUnlocked(false);
    setAdminEmail(null);
    setActiveTab('more');
    showToast('Signed out of Admin Panel', 'info');
  }, [showToast]);

  const approveSubmission = useCallback(
    async (id: string, updates?: Partial<PromptItem>) => {
      let approvedItem: PromptItem | undefined;
      setPrompts((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          approvedItem = {
            ...p,
            ...updates,
            status: 'approved',
            verified: true,
            rejectionReason: undefined,
          };
          return approvedItem;
        })
      );

      if (supabase && approvedItem && isUuid(id)) {
        try {
          await supabase.from('prompts').update(mapPromptToDb(approvedItem)).eq('id', id);
        } catch {
          // Non-fatal in demo
        }
      }
      showToast('Approved & published live with creator credit!');
    },
    [showToast]
  );

  const rejectSubmission = useCallback(
    async (id: string, reason: string) => {
      setPrompts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: 'rejected',
                verified: false,
                rejectionReason: reason.trim() || 'Needs more clarity before publishing.',
              }
            : p
        )
      );

      if (supabase && isUuid(id)) {
        try {
          await supabase
            .from('prompts')
            .update({ status: 'rejected', verified: false, rejection_reason: reason.trim() })
            .eq('id', id);
        } catch {
          // Non-fatal
        }
      }
      showToast('Submission declined', 'info');
    },
    [showToast]
  );

  const createOfficialPrompt = useCallback(
    async (input: Omit<PromptItem, 'id' | 'copiesCount' | 'createdAt' | 'status'>) => {
      const created: PromptItem = {
        ...input,
        id: generateUuid(),
        copiesCount: 0,
        status: 'approved',
        verified: true,
        createdAt: new Date().toISOString(),
      };
      setPrompts((prev) => [created, ...prev]);

      if (supabase) {
        try {
          await supabase.from('prompts').insert(mapPromptToDb(created));
        } catch {
          // Non-fatal
        }
      }
      showToast('Prompt published!');
    },
    [showToast]
  );

  const updatePrompt = useCallback(
    async (id: string, updates: Partial<PromptItem>) => {
      let nextItem: PromptItem | undefined;
      setPrompts((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          nextItem = { ...p, ...updates };
          return nextItem;
        })
      );
      if (supabase && nextItem && isUuid(id)) {
        try {
          await supabase.from('prompts').update(mapPromptToDb(nextItem)).eq('id', id);
        } catch {
          // Non-fatal
        }
      }
      showToast('Prompt updated');
    },
    [showToast]
  );

  const deletePrompt = useCallback(
    async (id: string) => {
      setPrompts((prev) => prev.filter((p) => p.id !== id));
      setFavorites((prev) => prev.filter((f) => f !== id));
      if (supabase && isUuid(id)) {
        try {
          await supabase.from('prompts').delete().eq('id', id);
        } catch {
          // Non-fatal
        }
      }
      showToast('Prompt deleted', 'info');
    },
    [showToast]
  );

  const saveTool = useCallback(
    async (tool: AiTool) => {
      const stamped: AiTool = { ...tool, updatedAt: new Date().toISOString() };
      setTools((prev) => {
        const exists = prev.some((t) => t.id === stamped.id);
        if (exists) {
          return prev.map((t) => (t.id === stamped.id ? stamped : t));
        }
        return [stamped, ...prev];
      });
      if (supabase) {
        try {
          await supabase.from('ai_tools').upsert(mapToolToDb(stamped));
        } catch {
          // Non-fatal
        }
      }
      showToast(`${stamped.name} saved`);
    },
    [showToast]
  );

  const updateToolStatus = useCallback(
    async (id: string, status: TrendStatus, trendScore?: number) => {
      let updated: AiTool | undefined;
      setTools((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          updated = {
            ...t,
            status,
            trendScore: trendScore ?? t.trendScore,
            updatedAt: new Date().toISOString(),
          };
          return updated;
        })
      );
      if (supabase && updated) {
        try {
          await supabase.from('ai_tools').update(mapToolToDb(updated)).eq('id', id);
        } catch {
          // Non-fatal
        }
      }
      showToast(`Status updated to ${status}`);
    },
    [showToast]
  );

  const deleteTool = useCallback(
    async (id: string) => {
      setTools((prev) => prev.filter((t) => t.id !== id));
      if (supabase) {
        try {
          await supabase.from('ai_tools').delete().eq('id', id);
        } catch {
          // Non-fatal
        }
      }
      showToast('AI tool removed', 'info');
    },
    [showToast]
  );

  const exportCatalog = useCallback(() => {
    const backup: CatalogBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      tools,
      prompts,
    };
    downloadCatalogJson(backup);
    showToast('Catalog backup downloaded (JSON)');
  }, [tools, prompts, showToast]);

  const importCatalog = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<CatalogBackup>;
        if (!Array.isArray(parsed.tools) || !Array.isArray(parsed.prompts)) {
          return { ok: false, message: 'JSON must include "tools" and "prompts" arrays.' };
        }
        setTools(parsed.tools);
        setPrompts(parsed.prompts);
        showToast(`Imported ${parsed.tools.length} AIs and ${parsed.prompts.length} prompts`);
        return { ok: true, message: 'Catalog imported successfully.' };
      } catch {
        return { ok: false, message: 'Invalid JSON format. Please check the file contents.' };
      }
    },
    [showToast]
  );

  const syncStarterToSupabase = useCallback(async () => {
    if (!supabase) {
      showToast('Connect Supabase first.', 'error');
      return;
    }
    try {
      const { error: toolsError } = await supabase
        .from('ai_tools')
        .upsert(SEED_TOOLS.map((t) => mapToolToDb(t)));
      if (toolsError) throw toolsError;

      const { data: existingRows, error: fetchError } = await supabase
        .from('prompts')
        .select('title, category_id');
      if (fetchError) throw fetchError;

      const existingKeys = new Set(
        (existingRows ?? []).map((r: { title: string; category_id: string }) => `${r.category_id}::${r.title}`)
      );

      const toInsert = SEED_PROMPTS.filter(
        (p) => !existingKeys.has(`${p.categoryId}::${p.title}`)
      ).map((p) =>
        mapPromptToDb({
          ...p,
          id: generateUuid(),
        })
      );

      if (toInsert.length > 0) {
        const { error: promptError } = await supabase.from('prompts').insert(toInsert);
        if (promptError) throw promptError;
      }

      await syncFromSupabase();
      showToast(
        toInsert.length > 0
          ? `Uploaded ${SEED_TOOLS.length} AIs & ${toInsert.length} starter prompts to Supabase!`
          : 'Starter catalog is already synced to Supabase!'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to sync starter catalog.';
      showToast(msg, 'error');
    }
  }, [showToast, syncFromSupabase]);

  const resetDemoData = useCallback(() => {
    setTools(SEED_TOOLS);
    setPrompts(SEED_PROMPTS);
    setFavorites([]);
    setRecentCopies([]);
    setMySubmissionIds([]);
    showToast('Demo data restored to defaults', 'info');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        exploreCategory,
        setExploreCategory,
        exploreToolId,
        setExploreToolId,
        openExploreFor,
        tools,
        prompts,
        approvedPrompts,
        pendingSubmissions,
        favorites,
        recentCopies,
        mySubmissionIds,
        isRemoteConnected: isSupabaseConfigured,
        isLoading,
        activePrompt,
        setActivePrompt,
        toggleFavorite,
        copyPromptText,
        submitCommunityPrompt,
        getToolById,
        isAdminUnlocked,
        adminEmail,
        isAuthBusy,
        loginAdmin,
        lockAdmin,
        approveSubmission,
        rejectSubmission,
        createOfficialPrompt,
        updatePrompt,
        deletePrompt,
        saveTool,
        updateToolStatus,
        deleteTool,
        exportCatalog,
        importCatalog,
        syncStarterToSupabase,
        resetDemoData,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
