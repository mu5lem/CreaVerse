import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  CheckCircle2,
  FlaskConical,
  MessageSquare,
  Scale,
  Flag,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { SCIENCE_TOPICS } from "../../data/topics";
import {
  CreateReplyInput,
  DiscussionMediaAttachment,
  DiscussionReply,
  DiscussionUser,
  ReplyStance,
  ThreadDetail,
} from "../../types/discussion";
import { MetricSnapshot, TopicId } from "../../types/science";
import { AttachedLabCard } from "./AttachedLabCard";
import { MathText } from "./MathText";
import { MediaAttachmentGallery, MediaAttachmentPicker } from "./MediaAttachmentControl";

interface ThreadDetailViewProps {
  detail: ThreadDetail;
  currentUser: DiscussionUser | null;
  onReport: (target: "thread" | "reply", id: string) => void;
  onDelete: (target: "thread" | "reply", id: string) => void;
  onRequireSignIn: () => void;
  onBack: () => void;
  onToggleThreadVote: (threadId: string) => Promise<void>;
  onToggleReplyVote: (replyId: string) => Promise<void>;
  onToggleVerifyReply: (replyId: string) => Promise<void>;
  onCreateReply: (input: CreateReplyInput) => Promise<void>;
  onOpenInCreaLab: (topicId: TopicId) => void;
  onSaveObservation: (summary: string, metrics: MetricSnapshot[]) => void;
}

function formatDateLabel(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

const ENDORSE_AT = 5;

/** Author standing earned from the community and from mentor verifications. */
function ReputationBadge({ points }: { points?: number }) {
  if (!points || points < 10) return null;
  const trusted = points >= 40;
  return (
    <span
      title={`${points} reputation points: upvotes received, plus mentor verifications`}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        trusted
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          : "bg-[var(--parchment)] text-[var(--muted-foreground)]"
      }`}
    >
      <BadgeCheck className="w-3 h-3" />
      {trusted ? "Trusted contributor" : "Contributor"}
    </span>
  );
}

export function ThreadDetailView({
  detail,
  currentUser,
  onReport,
  onDelete,
  onRequireSignIn,
  onBack,
  onToggleThreadVote,
  onToggleReplyVote,
  onToggleVerifyReply,
  onCreateReply,
  onOpenInCreaLab,
  onSaveObservation,
}: ThreadDetailViewProps) {
  const { thread, replies } = detail;
  const [stance, setStance] = useState<ReplyStance>(thread.kind === "debate" ? "pro" : "neutral");
  const [replyBody, setReplyBody] = useState("");
  const [attachTopicId, setAttachTopicId] = useState<TopicId | "">("");
  const [attachments, setAttachments] = useState<DiscussionMediaAttachment[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [replyError, setReplyError] = useState("");

  const canModerateVerify = currentUser?.role === "mentor";
  const isAdmin = Boolean(currentUser?.isAdmin);
  const modTools = (target: "thread" | "reply", id: string, authorId: string, reports?: number) => (
    <div className="flex items-center gap-2">
      {isAdmin && (reports ?? 0) > 0 && (
        <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
          {reports} report{reports === 1 ? "" : "s"}
        </span>
      )}
      {currentUser && currentUser.id !== authorId && (
        <button
          type="button"
          onClick={() => onReport(target, id)}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Report</span>
        </button>
      )}
      {currentUser && (isAdmin || currentUser.id === authorId) && (
        <button
          type="button"
          onClick={() => onDelete(target, id)}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>
      )}
    </div>
  );
  const proReplies = replies.filter((r) => r.stance === "pro");
  const conReplies = replies.filter((r) => r.stance === "con");
  const neutralReplies = replies.filter((r) => r.stance === "neutral");

  const selectableLabs = useMemo(() => {
    if (thread.discipline === "General") {
      return SCIENCE_TOPICS.slice(0, 60);
    }
    return SCIENCE_TOPICS.filter((t) => t.discipline === thread.discipline);
  }, [thread.discipline]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (replyBody.trim().length < 4 && attachments.length === 0) {
      setReplyError("Please enter reasoning or attach a file before posting.");
      return;
    }
    setSubmitting(true);
    setReplyError("");
    try {
      await onCreateReply({
        threadId: thread.id,
        stance: thread.kind === "question" ? "neutral" : stance,
        body: replyBody.trim() || "Shared supporting evidence attachment.",
        attachedLab: attachTopicId ? { topicId: attachTopicId } : undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
        author: currentUser!,
      });
      setReplyBody("");
      setAttachTopicId("");
      setAttachments([]);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : "Failed to post reply.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderReplyCard = (reply: DiscussionReply) => {
    const stanceLabel =
      reply.stance === "pro"
        ? "Supporting (Pro)"
        : reply.stance === "con"
          ? "Counter-Argument (Con)"
          : thread.kind === "debate"
            ? "Synthesis"
            : "Answer";

    return (
      <article
        key={reply.id}
        className={`rounded-2xl border p-4 space-y-3 transition-colors ${
          reply.isVerified
            ? "border-emerald-500/60 bg-emerald-500/[0.04]"
            : "border-[var(--border)] bg-[var(--card)]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 text-[var(--muted-foreground)]">
            <span className="font-semibold text-[var(--foreground)]">{reply.authorName}</span>
            <ReputationBadge points={detail.reputation?.[reply.authorId]} />
            {reply.authorRole === "mentor" && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--ember-text)] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Mentor</span>
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span
              className={
                reply.stance === "pro"
                  ? "text-emerald-700 dark:text-emerald-300 font-medium"
                  : reply.stance === "con"
                    ? "text-amber-700 dark:text-amber-300 font-medium"
                    : "text-[var(--muted-foreground)]"
              }
            >
              {stanceLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDateLabel(reply.createdAt)}</span>
          </div>

          <div className="flex items-center gap-3">
            {!reply.isVerified && reply.upvotes >= ENDORSE_AT && (reply.reportCount ?? 0) === 0 && (
              <span
                title={`${ENDORSE_AT}+ students found this helpful`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-300"
              >
                <BadgeCheck className="w-4 h-4" />
                <span>Community-Endorsed</span>
              </span>
            )}
            {reply.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <BadgeCheck className="w-4 h-4" />
                <span>Mentor-Verified</span>
              </span>
            )}
          </div>
        </div>

        <MathText text={reply.body} className="text-sm text-[var(--foreground)]" />

        <MediaAttachmentGallery attachments={reply.attachments} />

        {reply.attachedLab && (
          <AttachedLabCard
            attachment={reply.attachedLab}
            onOpenInCreaLab={onOpenInCreaLab}
            onSaveObservation={onSaveObservation}
            compact
          />
        )}

        <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleReplyVote(reply.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono tabular-nums rounded-lg border transition-colors cursor-pointer ${
              reply.userHasVoted
                ? "border-[var(--ember)] bg-[var(--parchment)] text-[var(--ember-text)] font-semibold"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>{reply.upvotes}</span>
          </button>

          <div className="flex items-center gap-2">
            {modTools("reply", reply.id, reply.authorId, reply.reportCount)}
            {canModerateVerify && (
              <button
                type="button"
                onClick={() => onToggleVerifyReply(reply.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-emerald-500/60 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{reply.isVerified ? "Unverify" : "Mark Mentor-Verified"}</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Discussions</span>
      </button>

      {/* Main Prompt Card */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[var(--muted-foreground)] flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-[var(--ember-text)]">
              {thread.kind === "debate" ? "Evidence Debate" : "Q&A"}
            </span>
            <span aria-hidden="true">·</span>
            <span>{thread.discipline}</span>
            {thread.level !== "General" && (
              <>
                <span aria-hidden="true">·</span>
                <span>{thread.level}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{thread.authorName}</span>
            <ReputationBadge points={detail.reputation?.[thread.authorId]} />
            <span aria-hidden="true">·</span>
            <span>{formatDateLabel(thread.createdAt)}</span>
          </div>

          {thread.hasVerifiedAnswer && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <BadgeCheck className="w-4 h-4" />
              <span>Verified Answer Present</span>
            </span>
          )}
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--foreground)] leading-snug text-balance">
          {thread.title}
        </h2>

        <MathText text={thread.body} className="text-sm sm:text-base text-[var(--foreground)]" />

        <MediaAttachmentGallery attachments={thread.attachments} />

        {thread.attachedLab && (
          <AttachedLabCard
            attachment={thread.attachedLab}
            onOpenInCreaLab={onOpenInCreaLab}
            onSaveObservation={onSaveObservation}
          />
        )}

        <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleThreadVote(thread.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border transition-colors cursor-pointer ${
                thread.userHasVoted
                  ? "border-[var(--ember)] bg-[var(--parchment)] text-[var(--ember-text)] font-semibold"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)]"
              }`}
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Upvote ({thread.upvotes})</span>
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] font-mono tabular-nums">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{replies.length} replies</span>
            </span>
            {modTools("thread", thread.id, thread.authorId, thread.reportCount)}
          </div>

          {thread.kind === "debate" && (
            <div className="inline-flex items-center gap-2 text-xs text-[var(--muted-foreground)] font-mono tabular-nums">
              <Scale className="w-3.5 h-3.5 text-[var(--ember-text)]" />
              <span>{proReplies.length} Pro</span>
              <span aria-hidden="true">/</span>
              <span>{conReplies.length} Con</span>
              <span aria-hidden="true">/</span>
              <span>{neutralReplies.length} Synthesis</span>
            </div>
          )}
        </div>
      </section>

      {/* Reply Composer */}
      {!currentUser ? (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 text-sm text-[var(--muted-foreground)] flex flex-wrap items-center justify-between gap-3">
          <span>Sign in to reply to this discussion.</span>
          <button
            type="button"
            onClick={onRequireSignIn}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer"
          >
            Sign in
          </button>
        </section>
      ) : (
        <form
          onSubmit={handleReplySubmit}
          className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-base font-semibold text-[var(--foreground)]">
              {thread.kind === "debate"
                ? "Contribute Evidence or Argument"
                : "Post Scientific Answer"}
            </h3>
            {thread.kind === "debate" && (
              <div className="flex items-center gap-1 p-1 bg-[var(--parchment)] rounded-lg border border-[var(--border)]">
                {(
                  [
                    { id: "pro", label: "Pro (For)" },
                    { id: "con", label: "Con (Counter)" },
                    { id: "neutral", label: "Synthesis" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStance(opt.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      stance === opt.id
                        ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <textarea
            rows={3}
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Add reasoning, experimental evidence, or math inside $...$ (e.g. $p^2 + 2pq + q^2 = 1$)"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--ember)]"
          />

          <MediaAttachmentPicker attachments={attachments} onChange={setAttachments} compact />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <FlaskConical className="w-3.5 h-3.5 text-[var(--ember-text)] shrink-0" />
              <select
                value={attachTopicId}
                onChange={(e) => setAttachTopicId(e.target.value as TopicId | "")}
                aria-label="Attach supporting simulation"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] max-w-[260px]"
              >
                <option value="">
                  {thread.discipline === "General"
                    ? "Attach a simulation (optional)"
                    : `Attach a ${thread.discipline} simulation (optional)`}
                </option>
                {selectableLabs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Posting..." : "Post Contribution"}
            </button>
          </div>

          {replyError && (
            <div className="text-xs text-rose-600 dark:text-rose-400 font-medium">{replyError}</div>
          )}
        </form>
      )}

      {/* Pro vs Con Evidence Columns for Debates */}
      {thread.kind === "debate" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                <h3 className="font-display text-base font-semibold text-emerald-700 dark:text-emerald-300">
                  Supporting Evidence (Pro · {proReplies.length})
                </h3>
              </div>
              {proReplies.length === 0 ? (
                <div className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--muted-foreground)]">
                  No Pro evidence posted yet. Be the first to support this position above.
                </div>
              ) : (
                proReplies.map(renderReplyCard)
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                <h3 className="font-display text-base font-semibold text-amber-700 dark:text-amber-300">
                  Counter-Evidence (Con · {conReplies.length})
                </h3>
              </div>
              {conReplies.length === 0 ? (
                <div className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--muted-foreground)]">
                  No Counter-Arguments yet. Challenge assumptions with equations or experiment
                  trials!
                </div>
              ) : (
                conReplies.map(renderReplyCard)
              )}
            </div>
          </div>

          {neutralReplies.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-semibold text-[var(--foreground)] pb-2 border-b border-[var(--border)]">
                Simulation Trials &amp; Synthesis ({neutralReplies.length})
              </h3>
              <div className="space-y-3">{neutralReplies.map(renderReplyCard)}</div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="font-display text-base font-semibold text-[var(--foreground)] pb-2 border-b border-[var(--border)]">
            Answers ({replies.length})
          </h3>
          {replies.length === 0 ? (
            <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] text-sm text-[var(--muted-foreground)]">
              No answers yet—share an equation walkthrough or attach a CreaLab simulation!
            </div>
          ) : (
            replies.map(renderReplyCard)
          )}
        </div>
      )}
    </div>
  );
}
