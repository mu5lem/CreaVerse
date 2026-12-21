import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUp,
  BadgeCheck,
  FlaskConical,
  MessageSquare,
  Paperclip,
  Plus,
  Scale,
  Search,
  X,
} from "lucide-react";
import { TOPIC_MAP } from "../../data/topics";
import { discussionRepository, DiscussionRepository } from "../../services/discussionRepository";
import {
  AttachedLabSnapshot,
  CreateReplyInput,
  CreateThreadInput,
  DiscussionDisciplineFilter,
  DiscussionThread,
  DiscussionUser,
  ThreadDetail,
  ThreadKind,
  ThreadSortOrder,
} from "../../types/discussion";
import { MetricSnapshot, TopicId } from "../../types/science";
import { filterThreads } from "../../utils/threadFilter";
import { MathText } from "./MathText";
import { ThreadComposerModal } from "./ThreadComposerModal";
import { ThreadDetailView } from "./ThreadDetailView";

export interface DiscussionHubProps {
  repository?: DiscussionRepository;
  /** Signed-in user, or null for guests (read-only). */
  currentUser: DiscussionUser | null;
  onRequireSignIn: () => void;
  initialAttachment?: AttachedLabSnapshot | null;
  onClearInitialAttachment?: () => void;
  onOpenInCreaLab: (topicId: TopicId) => void;
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

const DISCIPLINES: { id: DiscussionDisciplineFilter; label: string }[] = [
  { id: "All", label: "All" },
  { id: "General", label: "General" },
  { id: "Physics", label: "Physics" },
  { id: "Chemistry", label: "Chemistry" },
  { id: "Biology", label: "Biology" },
  { id: "Mathematics", label: "Mathematics" },
  { id: "Astronomy", label: "Astronomy" },
  { id: "Computer Science", label: "Computer Science" },
];

const FILTER_KEY = "creaverse:hub-filters";
const SORTS: ThreadSortOrder[] = ["top", "debated", "newest", "verified"];
function readSavedFilters(): {
  discipline: DiscussionDisciplineFilter;
  kind: "all" | ThreadKind;
  sort: ThreadSortOrder;
} {
  const fallback = {
    discipline: "All" as DiscussionDisciplineFilter,
    kind: "all" as const,
    sort: "top" as ThreadSortOrder,
  };
  try {
    const raw = JSON.parse(localStorage.getItem(FILTER_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return fallback;
    return {
      discipline: typeof raw.discipline === "string" ? raw.discipline : fallback.discipline,
      kind: raw.kind === "question" || raw.kind === "debate" ? raw.kind : "all",
      sort: SORTS.includes(raw.sort) ? raw.sort : "top",
    };
  } catch {
    return fallback;
  }
}

let threadCache: { uid: string | null; list: DiscussionThread[] } | null = null;

export function DiscussionHub({
  repository = discussionRepository,
  currentUser,
  onRequireSignIn,
  initialAttachment = null,
  onClearInitialAttachment,
  onOpenInCreaLab,
  onSaveObservation,
}: DiscussionHubProps) {
  const uid = currentUser?.id ?? null;
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState<{
    target: "thread" | "reply";
    id: string;
    mode: "delete" | "report";
  } | null>(null);
  const [reason, setReason] = useState("");
  const [discipline, setDiscipline] = useState<DiscussionDisciplineFilter>("All");
  const [kind, setKind] = useState<"all" | ThreadKind>("all");
  const [sort, setSort] = useState<ThreadSortOrder>("top");
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState<TopicId | "">("");

  // The last list is kept for the whole visit, so coming back to the hub shows it at once
  // and refreshes quietly in the background.
  const [allThreads, setThreads] = useState<DiscussionThread[]>(() =>
    threadCache && threadCache.uid === uid ? threadCache.list : [],
  );
  const [loading, setLoading] = useState(!(threadCache && threadCache.uid === uid));
  const threads = useMemo(
    () =>
      filterThreads(allThreads, {
        discipline,
        level: "All",
        kind,
        sort,
        search,
        topicIdFilter: topicFilter,
      }),
    [allThreads, discipline, kind, sort, search, topicFilter],
  );
  const [error, setError] = useState("");

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ThreadDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [composerOpen, setComposerOpen] = useState(false);
  const [draftAttachment, setDraftAttachment] = useState<AttachedLabSnapshot | undefined>(
    undefined,
  );

  // Bring back the subject, format and sort chosen last time. This runs after the first paint
  // so the page the server sends and the page in the browser start out identical.
  useEffect(() => {
    const saved = readSavedFilters();
    setDiscipline(saved.discipline);
    setKind(saved.kind);
    setSort(saved.sort);
  }, []);

  // Remember the subject, format and sort the person chose, for the next visit.
  useEffect(() => {
    try {
      localStorage.setItem(FILTER_KEY, JSON.stringify({ discipline, kind, sort }));
    } catch {
      /* storage unavailable: filters simply reset next time */
    }
  }, [discipline, kind, sort]);

  // One request loads every thread; choosing a subject or typing a search only filters it
  // on the device, so it responds instantly.
  const loadThreads = useCallback(async () => {
    setError("");
    try {
      const list = await repository.listAllThreads(uid);
      threadCache = { uid, list };
      setThreads(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load discussions.");
    } finally {
      setLoading(false);
    }
  }, [repository, uid]);

  const loadDetail = useCallback(
    async (threadId: string) => {
      setDetailLoading(true);
      try {
        const res = await repository.getThreadDetail(threadId, uid);
        setDetail(res);
      } finally {
        setDetailLoading(false);
      }
    },
    [repository, uid],
  );

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  useEffect(() => {
    if (selectedThreadId) {
      loadDetail(selectedThreadId);
    }
  }, [selectedThreadId, loadDetail]);

  useEffect(() => {
    if (!initialAttachment) return;
    setSelectedThreadId(null);
    setDraftAttachment(initialAttachment);
    setComposerOpen(true);
    onClearInitialAttachment?.();
  }, [initialAttachment, onClearInitialAttachment]);

  const run = async (fn: () => Promise<void>) => {
    setNotice("");
    try {
      await fn();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const handleToggleThreadVote = async (threadId: string) => {
    if (!uid) return onRequireSignIn();
    await run(async () => {
      const res = await repository.toggleThreadVote(threadId, uid);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId ? { ...t, upvotes: res.upvotes, userHasVoted: res.userHasVoted } : t,
        ),
      );
      setDetail((prev) =>
        prev && prev.thread.id === threadId
          ? {
              ...prev,
              thread: { ...prev.thread, upvotes: res.upvotes, userHasVoted: res.userHasVoted },
            }
          : prev,
      );
    });
  };

  const handleToggleReplyVote = async (replyId: string) => {
    if (!uid) return onRequireSignIn();
    await run(async () => {
      const res = await repository.toggleReplyVote(replyId, uid);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              replies: prev.replies.map((r) =>
                r.id === replyId
                  ? { ...r, upvotes: res.upvotes, userHasVoted: res.userHasVoted }
                  : r,
              ),
            }
          : prev,
      );
    });
  };

  const handleToggleVerifyReply = async (replyId: string) => {
    const current = detail?.replies.find((r) => r.id === replyId);
    await run(async () => {
      await repository.setReplyVerified(replyId, !current?.isVerified);
      if (selectedThreadId) await loadDetail(selectedThreadId);
      await loadThreads();
    });
  };

  const handleConfirm = async () => {
    if (!confirm) return;
    const c = confirm;
    setConfirm(null);
    await run(async () => {
      if (c.mode === "report") {
        await repository.report(c.target, c.id, reason);
        setNotice("Thanks. An admin will review this report.");
      } else {
        await repository.deletePost(c.target, c.id);
        if (c.target === "thread") setSelectedThreadId(null);
        else if (selectedThreadId) await loadDetail(selectedThreadId);
        await loadThreads();
      }
    });
    setReason("");
  };

  const openNew = () => {
    if (!uid) return onRequireSignIn();
    setDraftAttachment(undefined);
    setComposerOpen(true);
  };

  const handleCreateThread = async (input: CreateThreadInput) => {
    const created = await repository.createThread(input);
    setDraftAttachment(undefined);
    await loadThreads();
    setSelectedThreadId(created.id);
  };

  const handleCreateReply = async (input: CreateReplyInput) => {
    await repository.createReply(input);
    if (selectedThreadId) {
      await loadDetail(selectedThreadId);
    }
    await loadThreads();
  };

  const activeTopicMeta = topicFilter ? TOPIC_MAP[topicFilter] : undefined;

  return (
    <div className="space-y-5">
      {/* Compact Discussion Header Toolbar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--foreground)]">
            Discussion <span className="text-[var(--ember)]">Hub</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
            Ask general questions, share photos, PDFs, or attach simulations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Post</span>
          </button>
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--parchment)] text-xs text-[var(--foreground)]"
        >
          {notice}
        </div>
      )}

      {selectedThreadId ? (
        detailLoading || !detail ? (
          <div className="p-8 rounded-3xl border border-[var(--border)] bg-[var(--card)] text-sm text-[var(--muted-foreground)] text-center">
            Loading discussion...
          </div>
        ) : (
          <ThreadDetailView
            detail={detail}
            currentUser={currentUser}
            onRequireSignIn={onRequireSignIn}
            onReport={(target, id) =>
              uid ? setConfirm({ target, id, mode: "report" }) : onRequireSignIn()
            }
            onDelete={(target, id) => setConfirm({ target, id, mode: "delete" })}
            onBack={() => setSelectedThreadId(null)}
            onToggleThreadVote={handleToggleThreadVote}
            onToggleReplyVote={handleToggleReplyVote}
            onToggleVerifyReply={handleToggleVerifyReply}
            onCreateReply={handleCreateReply}
            onOpenInCreaLab={onOpenInCreaLab}
            onSaveObservation={onSaveObservation}
          />
        )
      ) : (
        <>
          {/* Filter & Search Toolbar */}
          <section aria-label="Discussion filters" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Subject channels"
                className="flex items-center gap-1 p-1 bg-[var(--parchment)] border border-[var(--border)] rounded-xl overflow-x-auto"
              >
                {DISCIPLINES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDiscipline(d.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      discipline === d.id
                        ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search questions or topics..."
                    aria-label="Search discussions"
                    className="pl-8 pr-7 py-1.5 text-xs rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] w-48"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as "all" | ThreadKind)}
                  aria-label="Filter by post format"
                  className="px-3 py-1.5 text-xs rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
                >
                  <option value="all">All Formats</option>
                  <option value="question">Questions</option>
                  <option value="debate">Debates</option>
                </select>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as ThreadSortOrder)}
                  aria-label="Sort discussions"
                  className="px-3 py-1.5 text-xs rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
                >
                  <option value="top">Top Voted</option>
                  <option value="debated">Most Active</option>
                  <option value="verified">Mentor-Verified First</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {activeTopicMeta && (
              <div className="px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--parchment)] flex items-center justify-between gap-3 text-xs">
                <span>
                  Showing threads linked to simulation:{" "}
                  <strong className="text-[var(--foreground)]">{activeTopicMeta.title}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setTopicFilter("")}
                  className="text-[var(--ember-text)] font-medium hover:underline cursor-pointer"
                >
                  Show All Topics
                </button>
              </div>
            )}
          </section>

          {/* Feed States */}
          {error ? (
            <div className="p-6 rounded-2xl border border-rose-500/40 bg-[var(--card)] text-sm text-rose-600 dark:text-rose-400">
              {error}
            </div>
          ) : loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl border border-[var(--border)] bg-[var(--card)] animate-pulse"
                />
              ))}
            </div>
          ) : threads.length === 0 ? (
            <div className="p-8 rounded-3xl border border-[var(--border)] bg-[var(--card)] text-center space-y-3">
              <p className="text-sm text-[var(--muted-foreground)]">
                No questions or debates match your current filters yet.
              </p>
              <button
                type="button"
                onClick={openNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Start the First Post</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {threads.map((t) => {
                const labMeta = t.attachedLab ? TOPIC_MAP[t.attachedLab.topicId] : undefined;
                const fileCount = t.attachments?.length ?? 0;
                return (
                  <article
                    key={t.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 hover:border-[var(--ember)]/60 transition-colors flex items-start gap-4"
                  >
                    {/* Left Upvote Rail */}
                    <button
                      type="button"
                      onClick={() => handleToggleThreadVote(t.id)}
                      aria-label={`Upvote ${t.title}`}
                      className={`flex flex-col items-center justify-center min-w-[48px] py-2 px-2 rounded-xl border font-mono text-xs tabular-nums transition-colors shrink-0 cursor-pointer ${
                        t.userHasVoted
                          ? "border-[var(--ember)] bg-[var(--parchment)] text-[var(--ember-text)] font-semibold"
                          : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <ArrowUp className="w-3.5 h-3.5 mb-0.5" />
                      <span>{t.upvotes}</span>
                    </button>

                    {/* Content Body */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-[var(--ember-text)]">
                            {t.kind === "debate" ? "Debate" : "Q&A"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{t.discipline}</span>
                          {t.level !== "General" && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{t.level}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{t.authorName}</span>
                        </div>

                        {t.hasVerifiedAnswer && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            <span>Mentor-Verified</span>
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedThreadId(t.id)}
                        className="text-left block w-full cursor-pointer group"
                      >
                        <h3 className="font-display text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--ember-text)] transition-colors leading-snug">
                          {t.title}
                        </h3>
                      </button>

                      <MathText
                        text={t.body}
                        className="text-xs sm:text-sm text-[var(--muted-foreground)] line-clamp-2"
                      />

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-4 text-[var(--muted-foreground)] font-mono tabular-nums">
                          <button
                            type="button"
                            onClick={() => setSelectedThreadId(t.id)}
                            className="inline-flex items-center gap-1.5 hover:text-[var(--foreground)] cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{t.replyCount} replies</span>
                          </button>

                          {t.kind === "debate" && (
                            <span className="inline-flex items-center gap-1.5">
                              <Scale className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                              <span>
                                {t.proCount} Pro / {t.conCount} Con
                              </span>
                            </span>
                          )}

                          {fileCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-[var(--foreground)] font-sans">
                              <Paperclip className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                              <span>
                                {fileCount} {fileCount === 1 ? "file" : "files"}
                              </span>
                            </span>
                          )}

                          {labMeta && (
                            <button
                              type="button"
                              onClick={() => onOpenInCreaLab(labMeta.id)}
                              className="inline-flex items-center gap-1.5 text-[var(--foreground)] hover:text-[var(--ember-text)] cursor-pointer font-sans"
                            >
                              <FlaskConical className="w-3.5 h-3.5 text-[var(--ember-text)]" />
                              <span className="truncate max-w-[230px]">{labMeta.title}</span>
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedThreadId(t.id)}
                          className="text-xs font-semibold text-[var(--ember-text)] hover:underline cursor-pointer"
                        >
                          Open →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {currentUser && (
        <ThreadComposerModal
          open={composerOpen}
          onClose={() => {
            setComposerOpen(false);
            setDraftAttachment(undefined);
          }}
          currentUser={currentUser}
          initialAttachment={draftAttachment}
          onSubmit={handleCreateThread}
        />
      )}

      {confirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 p-4 flex items-center justify-center"
          role="alertdialog"
          aria-modal="true"
          aria-label={confirm.mode === "delete" ? "Delete post" : "Report post"}
          onClick={() => setConfirm(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-base font-semibold text-[var(--foreground)]">
              {confirm.mode === "delete" ? "Delete this post?" : "Report this post?"}
            </h3>
            {confirm.mode === "report" ? (
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value.slice(0, 300))}
                placeholder="What is wrong with it? (optional)"
                rows={3}
                className="w-full text-sm rounded-xl border border-[var(--border)] bg-[var(--background)] p-2"
              />
            ) : (
              <p className="text-sm text-[var(--muted-foreground)]">
                This cannot be undone.
                {confirm.target === "thread" ? " Its replies will be removed too." : ""}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                className="px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer"
              >
                {confirm.mode === "delete" ? "Delete" : "Send report"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
