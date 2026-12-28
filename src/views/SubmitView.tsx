import { useMemo, useState } from 'react';
import { BadgeCheck, CheckCircle2, Clock, Send, Sparkles, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { formatRelativeDate } from '../lib/storage';
import { CategoryId, PromptTier } from '../types';

export function SubmitView() {
  const { tools, prompts, mySubmissionIds, submitCommunityPrompt, getToolById, showToast } = useApp();

  const [categoryId, setCategoryId] = useState<CategoryId>('chat');
  const [aiChoice, setAiChoice] = useState<string>('gemini');
  const [suggestedAiName, setSuggestedAiName] = useState('');
  const [task, setTask] = useState('');
  const [tier, setTier] = useState<PromptTier>('Detailed');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [creditName, setCreditName] = useState('');
  const [creditHandle, setCreditHandle] = useState('');
  const [submittedOk, setSubmittedOk] = useState(false);

  const toolsForCategory = useMemo(
    () =>
      tools
        .filter((t) => t.categoryId === categoryId && t.status !== 'archived')
        .sort((a, b) => b.trendScore - a.trendScore),
    [tools, categoryId]
  );

  const mySubmissions = useMemo(
    () =>
      prompts
        .filter((p) => mySubmissionIds.includes(p.id))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [prompts, mySubmissionIds]
  );

  const handleCategoryChange = (nextCat: CategoryId) => {
    setCategoryId(nextCat);
    const firstTool = tools.find((t) => t.categoryId === nextCat && t.status !== 'archived');
    setAiChoice(firstTool?.id ?? 'new');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !task.trim() || !content.trim() || !creditName.trim()) {
      showToast('Please fill in Title, Task, Prompt, and Your Credit Name.', 'error');
      return;
    }
    if (aiChoice === 'new' && !suggestedAiName.trim()) {
      showToast('Please type the name of the new AI you are suggesting.', 'error');
      return;
    }

    await submitCommunityPrompt({
      categoryId,
      aiToolId: aiChoice === 'new' ? null : aiChoice,
      suggestedAiName: aiChoice === 'new' ? suggestedAiName.trim() : undefined,
      task: task.trim(),
      tier,
      title: title.trim(),
      content: content.trim(),
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      creditName: creditName.trim(),
      creditHandle: creditHandle.trim() || undefined,
    });

    setTitle('');
    setTask('');
    setContent('');
    setTagsText('');
    setSuggestedAiName('');
    setSubmittedOk(true);
    window.setTimeout(() => setSubmittedOk(false), 4500);
  };

  const selectedToolName =
    aiChoice === 'new'
      ? suggestedAiName.trim() || 'New AI Suggestion'
      : getToolById(aiChoice)?.name ?? CATEGORY_MAP[categoryId].name;

  return (
    <div className="space-y-6 pb-6">
      {/* Intro card */}
      <section className="rounded-3xl border border-sky-500/25 bg-gradient-to-br from-sky-500/12 via-[#111524] to-violet-500/10 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Submit Your Prompt & Get Credited</h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Every submission goes to our <span className="font-semibold text-white">Pending Review Queue</span>.
              Once our team checks and verifies it, it goes live publicly with your{' '}
              <span className="font-semibold text-sky-300">verified creator credit</span>!
            </p>
          </div>
        </div>
      </section>

      {submittedOk && (
        <div className="animate-fade-up flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="font-semibold">Prompt sent for verification!</p>
            <p className="text-emerald-300/80">
              Tip: Open <span className="font-semibold">More → Admin Panel</span> (demo PIN: 1234) to test approving it right now.
            </p>
          </div>
        </div>
      )}

      {/* Submission form */}
      <form onSubmit={handleSubmit} className="surface-card rounded-3xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">Section</span>
            <select
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value as CategoryId)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">AI Tool</span>
            <select
              value={aiChoice}
              onChange={(e) => setAiChoice(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
            >
              {toolsForCategory.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
              <option value="new">+ Suggest a new trending AI</option>
            </select>
          </label>
        </div>

        {aiChoice === 'new' && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-sky-300">
              Name of the new trending AI *
            </span>
            <input
              type="text"
              value={suggestedAiName}
              onChange={(e) => setSuggestedAiName(e.target.value)}
              placeholder="e.g., Sora 2, Runway Gen-4, Bolt..."
              className="w-full rounded-xl border border-sky-500/40 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </label>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">Task Type *</span>
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g., Debugging, Product Ad, Exam Prep"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">Prompt Depth</span>
            <div className="grid grid-cols-3 gap-2">
              {(['Quick', 'Detailed', 'Pro'] as const).map((level) => (
                <button
                  type="button"
                  key={level}
                  onClick={() => setTier(level)}
                  className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                    tier === level
                      ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-300">Prompt Title *</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Cinematic Golden Hour Drone Reveal"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Prompt Text *</span>
            <span className="text-[11px] text-slate-500">Use [Topic] for editable blanks</span>
          </div>
          <textarea
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write the exact prompt people should copy. Tip: wrap blanks like [Product] or [Audience] so users can quick-fill them!"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-300">
            Tags (comma separated, optional)
          </span>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="cinema, reels, fast"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
          />
        </label>

        {/* Creator Credit */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <BadgeCheck className="h-4 w-4 text-sky-400" />
            Your Creator Credit
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-400">Display Name *</span>
              <input
                type="text"
                value={creditName}
                onChange={(e) => setCreditName(e.target.value)}
                placeholder="e.g., Sam Patel"
                className="w-full rounded-xl border border-slate-700 bg-[#0c101b] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-400">Handle / Social (optional)</span>
              <input
                type="text"
                value={creditHandle}
                onChange={(e) => setCreditHandle(e.target.value)}
                placeholder="e.g., @samprompts"
                className="w-full rounded-xl border border-slate-700 bg-[#0c101b] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Mini Live Preview */}
        {(title || content) && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-3.5 space-y-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Preview Card
            </span>
            <p className="text-xs font-bold text-white">
              {title || 'Untitled prompt'}{' '}
              <span className="font-normal text-slate-400">
                • {selectedToolName} • {tier}
              </span>
            </p>
            <p className="text-[11px] font-mono text-slate-300 line-clamp-2">{content || '...'}</p>
            <p className="text-[11px] text-sky-300">
              By {creditName || 'Your Name'} {creditHandle && `(${creditHandle})`}
            </p>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-sky-500 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 hover:opacity-95 transition"
        >
          <Send className="h-4 w-4" />
          Submit for Verification
        </button>
      </form>

      {/* My Submission Tracker */}
      {mySubmissions.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-white px-0.5">Your Submissions</h2>
          <div className="space-y-2.5">
            {mySubmissions.map((sub) => (
              <div key={sub.id} className="surface-card rounded-2xl p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{sub.title}</h3>
                    <p className="text-[11px] text-slate-400">
                      {CATEGORY_MAP[sub.categoryId].name} • {sub.task} • {formatRelativeDate(sub.createdAt)}
                    </p>
                  </div>
                  {sub.status === 'pending' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      <Clock className="h-3 w-3" /> Pending Review
                    </span>
                  )}
                  {sub.status === 'approved' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Live with Credit
                    </span>
                  )}
                  {sub.status === 'rejected' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-rose-300">
                      <XCircle className="h-3 w-3" /> Declined
                    </span>
                  )}
                </div>
                {sub.status === 'rejected' && sub.rejectionReason && (
                  <p className="text-xs text-rose-300/90">Note: {sub.rejectionReason}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
