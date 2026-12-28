import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Edit3,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { ToolAvatar, TrendStatusPill } from '../components/ToolBadge';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { formatRelativeDate, slugify } from '../lib/storage';
import { AiTool, CategoryId, PromptItem, PromptTier, TrendStatus } from '../types';

type AdminTab = 'queue' | 'trends' | 'prompts' | 'data';

const COLOR_PRESETS = ['#8b5cf6', '#38bdf8', '#34d399', '#fb7185', '#fbbf24', '#f97316', '#e879f9', '#64748b'];

export function AdminView() {
  const {
    tools,
    prompts,
    approvedPrompts,
    pendingSubmissions,
    isAdminUnlocked,
    adminEmail,
    lockAdmin,
    setActiveTab,
    getToolById,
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
    isRemoteConnected,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('queue');

  // Queue editing state
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [subDraft, setSubDraft] = useState<Partial<PromptItem>>({});
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  // AI Trends form state
  const [showNewTool, setShowNewTool] = useState(false);
  const [newToolName, setNewToolName] = useState('');
  const [newToolCat, setNewToolCat] = useState<CategoryId>('video');
  const [newToolTagline, setNewToolTagline] = useState('');
  const [newToolStatus, setNewToolStatus] = useState<TrendStatus>('new');
  const [newToolScore, setNewToolScore] = useState(88);
  const [newToolColor, setNewToolColor] = useState('#fb7185');

  // Prompt manager state
  const [promptQuery, setPromptQuery] = useState('');
  const [showNewPrompt, setShowNewPrompt] = useState(false);
  const [pCat, setPCat] = useState<CategoryId>('chat');
  const [pTool, setPTool] = useState<string>('gemini');
  const [pTask, setPTask] = useState('');
  const [pTier, setPTier] = useState<PromptTier>('Detailed');
  const [pTitle, setPTitle] = useState('');
  const [pContent, setPContent] = useState('');
  const [pTags, setPTags] = useState('');
  const [pCredit, setPCredit] = useState('PromptPulse Team');

  // Import state
  const [importJson, setImportJson] = useState('');
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const sortedTools = useMemo(
    () => [...tools].sort((a, b) => b.trendScore - a.trendScore),
    [tools]
  );

  const filteredLivePrompts = useMemo(() => {
    const q = promptQuery.trim().toLowerCase();
    return approvedPrompts.filter((p) => {
      if (!q) return true;
      const toolName = getToolById(p.aiToolId)?.name ?? '';
      return `${p.title} ${p.task} ${toolName} ${p.creditName}`.toLowerCase().includes(q);
    });
  }, [approvedPrompts, promptQuery, getToolById]);

  if (!isAdminUnlocked) {
    return (
      <div className="surface-card rounded-3xl p-8 text-center space-y-3">
        <Lock className="mx-auto h-8 w-8 text-violet-400" />
        <p className="text-sm font-bold text-white">Admin Panel is Locked</p>
        <p className="text-xs text-slate-400">Sign in with your Supabase admin account in the More tab.</p>
        <button
          onClick={() => setActiveTab('more')}
          className="rounded-xl bg-violet-500 px-4 py-2 text-xs font-semibold text-white"
        >
          Go to More
        </button>
      </div>
    );
  }

  const startEditSub = (item: PromptItem) => {
    setEditingSubId(item.id);
    setSubDraft({
      title: item.title,
      task: item.task,
      tier: item.tier,
      content: item.content,
      creditName: item.creditName,
      creditHandle: item.creditHandle,
      aiToolId: item.aiToolId,
      categoryId: item.categoryId,
    });
  };

  const handleAddTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolName.trim()) {
      showToast('Enter an AI tool name', 'error');
      return;
    }
    const slug = slugify(newToolName);
    const shortCode = newToolName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2) || 'AI';

    const tool: AiTool = {
      id: `${slug}-${Date.now().toString(36).slice(-3)}`,
      name: newToolName.trim(),
      slug,
      categoryId: newToolCat,
      tagline: newToolTagline.trim() || `Curated prompts for ${newToolName.trim()}`,
      status: newToolStatus,
      trendScore: newToolScore,
      accentColor: newToolColor,
      shortCode,
      updatedAt: new Date().toISOString(),
    };
    await saveTool(tool);
    setNewToolName('');
    setNewToolTagline('');
    setShowNewTool(false);
  };

  const handleCreatePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pTask.trim() || !pContent.trim()) {
      showToast('Title, Task, and Prompt Text are required.', 'error');
      return;
    }
    await createOfficialPrompt({
      categoryId: pCat,
      aiToolId: pTool || null,
      task: pTask.trim(),
      tier: pTier,
      title: pTitle.trim(),
      content: pContent.trim(),
      tags: pTags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      creditName: pCredit.trim() || 'PromptPulse Team',
      source: pCredit.trim() && pCredit.trim() !== 'PromptPulse Team' ? 'community' : 'official',
      verified: true,
    });
    setPTitle('');
    setPTask('');
    setPContent('');
    setPTags('');
    setShowNewPrompt(false);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const result = importCatalog(text);
      setImportFeedback(result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header banner */}
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-violet-500/30 bg-gradient-to-r from-violet-500/15 via-[#111524] to-sky-500/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/25 text-violet-200">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Creator Admin Dashboard</h1>
            <p className="text-[11px] text-slate-300">
              {adminEmail ? `${adminEmail} • ` : ''}
              {pendingSubmissions.length} pending • {tools.length} AIs • {prompts.length} total prompts
            </p>
          </div>
        </div>
        <button
          onClick={lockAdmin}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
        >
          <Lock className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-1.5">
        {(
          [
            { id: 'queue', label: `Queue (${pendingSubmissions.length})` },
            { id: 'trends', label: 'AI Trends' },
            { id: 'prompts', label: 'Prompts' },
            { id: 'data', label: 'Backup' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              tab === item.id
                ? 'bg-violet-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ===================== TAB 1: MODERATION QUEUE ===================== */}
      {tab === 'queue' && (
        <div className="space-y-3">
          {pendingSubmissions.length === 0 ? (
            <div className="surface-card rounded-3xl p-8 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
              <p className="text-sm font-semibold text-white">Queue is completely clear!</p>
              <p className="text-xs text-slate-400">
                New user submissions from the Submit tab will show up here for your review.
              </p>
            </div>
          ) : (
            pendingSubmissions.map((sub) => {
              const isEditing = editingSubId === sub.id;
              const isRejecting = rejectingId === sub.id;
              const tool = getToolById(sub.aiToolId);

              return (
                <div key={sub.id} className="surface-card rounded-3xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          Pending
                        </span>
                        <span className="text-xs text-slate-400">
                          {CATEGORY_MAP[sub.categoryId].name} • {tool?.name ?? sub.suggestedAiName ?? 'New AI'} •{' '}
                          {sub.tier}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatRelativeDate(sub.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-white">{sub.title}</h3>
                      <p className="text-xs text-sky-300 mt-0.5">
                        Credit: <span className="font-semibold">{sub.creditName}</span>{' '}
                        {sub.creditHandle && `(${sub.creditHandle})`}
                      </p>
                    </div>
                    <button
                      onClick={() => (isEditing ? setEditingSubId(null) : startEditSub(sub))}
                      className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white"
                      title="Edit before approving"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {sub.suggestedAiName && !sub.aiToolId && (
                    <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
                      User suggested adding a new trending AI:{' '}
                      <span className="font-bold">{sub.suggestedAiName}</span>. You can add it in the{' '}
                      <button
                        onClick={() => {
                          setNewToolName(sub.suggestedAiName ?? '');
                          setNewToolCat(sub.categoryId);
                          setShowNewTool(true);
                          setTab('trends');
                        }}
                        className="underline font-semibold"
                      >
                        AI Trends tab
                      </button>
                      .
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-2.5 rounded-2xl border border-slate-700/80 bg-slate-950/70 p-3">
                      <input
                        type="text"
                        value={subDraft.title ?? ''}
                        onChange={(e) => setSubDraft((d) => ({ ...d, title: e.target.value }))}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                        placeholder="Title"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={subDraft.creditName ?? ''}
                          onChange={(e) => setSubDraft((d) => ({ ...d, creditName: e.target.value }))}
                          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                          placeholder="Creator Credit"
                        />
                        <select
                          value={subDraft.aiToolId ?? ''}
                          onChange={(e) =>
                            setSubDraft((d) => ({ ...d, aiToolId: e.target.value || null }))
                          }
                          className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                        >
                          <option value="">Keep suggested AI</option>
                          {tools.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name} ({CATEGORY_MAP[t.categoryId].name})
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={4}
                        value={subDraft.content ?? ''}
                        onChange={(e) => setSubDraft((d) => ({ ...d, content: e.target.value }))}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 font-mono text-xs text-white"
                      />
                    </div>
                  ) : (
                    <pre className="whitespace-pre-wrap rounded-2xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-xs text-slate-200 leading-relaxed">
                      {sub.content}
                    </pre>
                  )}

                  {isRejecting && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={rejectNote}
                        onChange={(e) => setRejectNote(e.target.value)}
                        placeholder="Optional reason for declining..."
                        className="flex-1 rounded-xl border border-rose-500/40 bg-slate-950 px-3 py-2 text-xs text-white"
                      />
                      <button
                        onClick={async () => {
                          await rejectSubmission(sub.id, rejectNote);
                          setRejectingId(null);
                          setRejectNote('');
                        }}
                        className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-bold text-white"
                      >
                        Confirm
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={async () => {
                        await approveSubmission(sub.id, isEditing ? subDraft : undefined);
                        setEditingSubId(null);
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-2.5 text-xs font-bold text-slate-950 transition"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve & Credit Creator
                    </button>
                    <button
                      onClick={() => setRejectingId(isRejecting ? null : sub.id)}
                      className="flex items-center justify-center gap-1 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2.5 text-xs font-semibold text-rose-300 transition"
                    >
                      <XCircle className="h-4 w-4" />
                      Decline
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ===================== TAB 2: AI TRENDS MANAGER ===================== */}
      {tab === 'trends' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Add trending AIs or shift fading tools down — updates the app instantly!
            </p>
            <button
              onClick={() => setShowNewTool((v) => !v)}
              className="flex items-center gap-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 px-3.5 py-2 text-xs font-bold text-white transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Trending AI
            </button>
          </div>

          {showNewTool && (
            <form onSubmit={handleAddTool} className="surface-card rounded-3xl p-4 space-y-3 border-violet-500/30">
              <h3 className="text-sm font-bold text-white">Add New AI Tool</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newToolName}
                  onChange={(e) => setNewToolName(e.target.value)}
                  placeholder="AI Name (e.g., Sora 2, Runway Gen-4)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <select
                  value={newToolCat}
                  onChange={(e) => setNewToolCat(e.target.value as CategoryId)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={newToolTagline}
                onChange={(e) => setNewToolTagline(e.target.value)}
                placeholder="Short description of what it's best for..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newToolStatus}
                  onChange={(e) => setNewToolStatus(e.target.value as TrendStatus)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  <option value="trending">🔥 Trending</option>
                  <option value="new">✨ New</option>
                  <option value="active">✅ Active</option>
                  <option value="fading">📉 Fading</option>
                </select>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  Score: <span className="font-bold text-white">{newToolScore}</span>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={newToolScore}
                    onChange={(e) => setNewToolScore(Number(e.target.value))}
                    className="flex-1 accent-violet-500"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Color:</span>
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewToolColor(c)}
                    className={`h-6 w-6 rounded-full border-2 transition ${
                      newToolColor === c ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-violet-500 hover:bg-violet-400 py-2 text-xs font-bold text-white"
                >
                  Save AI Tool
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewTool(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {sortedTools.map((tool) => {
              const count = prompts.filter((p) => p.aiToolId === tool.id && p.status === 'approved').length;
              return (
                <div
                  key={tool.id}
                  className="surface-card rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ToolAvatar tool={tool} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-white truncate">{tool.name}</span>
                        <TrendStatusPill status={tool.status} />
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {CATEGORY_MAP[tool.categoryId].name} • {count} live prompts • Score{' '}
                        {tool.trendScore}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={tool.status}
                      onChange={(e) => {
                        const next = e.target.value as TrendStatus;
                        const suggestedScore =
                          next === 'trending'
                            ? Math.max(tool.trendScore, 90)
                            : next === 'fading'
                              ? Math.min(tool.trendScore, 35)
                              : next === 'archived'
                                ? 5
                                : tool.trendScore;
                        updateToolStatus(tool.id, next, suggestedScore);
                      }}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      <option value="trending">Trending</option>
                      <option value="new">New</option>
                      <option value="active">Active</option>
                      <option value="fading">Fading</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      onClick={() => deleteTool(tool.id)}
                      className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition"
                      title="Delete AI tool"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================== TAB 3: PROMPTS MANAGER ===================== */}
      {tab === 'prompts' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={promptQuery}
                onChange={(e) => setPromptQuery(e.target.value)}
                placeholder="Search live prompts..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white"
              />
            </div>
            <button
              onClick={() => setShowNewPrompt((v) => !v)}
              className="flex items-center gap-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 px-3.5 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              New Prompt
            </button>
          </div>

          {showNewPrompt && (
            <form onSubmit={handleCreatePrompt} className="surface-card rounded-3xl p-4 space-y-3 border-violet-500/30">
              <h3 className="text-sm font-bold text-white">Add Official Prompt</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={pCat}
                  onChange={(e) => {
                    const c = e.target.value as CategoryId;
                    setPCat(c);
                    const first = tools.find((t) => t.categoryId === c);
                    setPTool(first?.id ?? '');
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={pTool}
                  onChange={(e) => setPTool(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  {tools
                    .filter((t) => t.categoryId === pCat)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={pTask}
                  onChange={(e) => setPTask(e.target.value)}
                  placeholder="Task (e.g., Reels Hook)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <select
                  value={pTier}
                  onChange={(e) => setPTier(e.target.value as PromptTier)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  <option value="Quick">Quick</option>
                  <option value="Detailed">Detailed</option>
                  <option value="Pro">Pro</option>
                </select>
                <input
                  type="text"
                  value={pCredit}
                  onChange={(e) => setPCredit(e.target.value)}
                  placeholder="Credit name"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                placeholder="Prompt Title"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={4}
                value={pContent}
                onChange={(e) => setPContent(e.target.value)}
                placeholder="Prompt text..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-white"
              />
              <input
                type="text"
                value={pTags}
                onChange={(e) => setPTags(e.target.value)}
                placeholder="Tags comma separated"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-violet-500 hover:bg-violet-400 py-2.5 text-xs font-bold text-white"
              >
                Publish Prompt Live
              </button>
            </form>
          )}

          <div className="space-y-2">
            {filteredLivePrompts.map((p) => (
              <div
                key={p.id}
                className="surface-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{p.title}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {getToolById(p.aiToolId)?.name ?? CATEGORY_MAP[p.categoryId].name} • {p.task} •{' '}
                    {p.tier} • By {p.creditName}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    value={p.tier}
                    onChange={(e) => updatePrompt(p.id, { tier: e.target.value as PromptTier })}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200"
                  >
                    <option value="Quick">Quick</option>
                    <option value="Detailed">Detailed</option>
                    <option value="Pro">Pro</option>
                  </select>
                  <button
                    onClick={() => deletePrompt(p.id)}
                    className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:text-rose-400"
                    title="Delete prompt"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================== TAB 4: DATA & SUPABASE ===================== */}
      {tab === 'data' && (
        <div className="space-y-4">
          <div className="surface-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Database className="h-4 w-4 text-sky-400" />
              Backend Connection
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Current Mode:{' '}
              <span className={isRemoteConnected ? 'text-emerald-300 font-semibold' : 'text-violet-300 font-semibold'}>
                {isRemoteConnected ? 'Live Supabase Connected' : 'Local Demo Mode (stored on this device)'}
              </span>
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              When you are ready to launch on Google Play Store so everyone sees your updates live,
              run <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">supabase/schema.sql</code>{' '}
              inside a free Supabase project and add your keys to{' '}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">.env</code>. Full
              beginner steps are inside <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">README.md</code>.
            </p>
            {isRemoteConnected && (
              <div className="pt-1">
                <button
                  onClick={syncStarterToSupabase}
                  className="flex items-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 transition"
                >
                  <Upload className="h-4 w-4" />
                  Upload Starter Catalog to Supabase
                </button>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Safely uploads all 18 starter AIs & curated prompts to your live database (skips duplicates).
                </p>
              </div>
            )}
          </div>

          <div className="surface-card rounded-3xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Export / Import JSON Backup</h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={exportCatalog}
                className="flex items-center gap-2 rounded-xl bg-sky-500/20 border border-sky-500/40 px-4 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/30 transition"
              >
                <Download className="h-4 w-4" />
                Download JSON Backup
              </button>

              <label className="cursor-pointer flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500 transition">
                <Upload className="h-4 w-4" />
                Import JSON File
                <input type="file" accept=".json,application/json" onChange={handleFileImport} className="hidden" />
              </label>
            </div>

            <div className="space-y-2 pt-2">
              <textarea
                rows={4}
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                placeholder='Or paste exported catalog JSON here (must contain "tools" and "prompts")...'
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-[11px] text-white"
              />
              <button
                onClick={() => {
                  const res = importCatalog(importJson);
                  setImportFeedback(res);
                  if (res.ok) setImportJson('');
                }}
                disabled={!importJson.trim()}
                className="rounded-xl bg-violet-500 disabled:opacity-40 hover:bg-violet-400 px-4 py-2 text-xs font-bold text-white transition"
              >
                Restore From Pasted JSON
              </button>
              {importFeedback && (
                <p
                  className={`text-xs font-medium ${
                    importFeedback.ok ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {importFeedback.message}
                </p>
              )}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 text-center">
            PromptPulse v1.0.1 • Hosted on GitHub Pages • All Rights Reserved
          </p>
        </div>
      )}
    </div>
  );
}
