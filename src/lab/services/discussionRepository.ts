import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type {
  AttachedLabSnapshot,
  CreateReplyInput,
  CreateThreadInput,
  DiscussionMediaAttachment,
  DiscussionReply,
  DiscussionThread,
  ReplyStance,
  ThreadDetail,
  ThreadFilterParams,
  ThreadKind,
} from "../types/discussion";
import type { MetricSnapshot } from "../types/science";

/** Contract used by the Discussion Hub UI. */
export interface DiscussionRepository {
  listThreads(
    params: ThreadFilterParams,
    currentUserId: string | null,
  ): Promise<DiscussionThread[]>;
  getThreadDetail(threadId: string, currentUserId: string | null): Promise<ThreadDetail | null>;
  createThread(input: CreateThreadInput): Promise<DiscussionThread>;
  createReply(input: CreateReplyInput): Promise<DiscussionReply>;
  toggleThreadVote(
    threadId: string,
    userId: string,
  ): Promise<{ upvotes: number; userHasVoted: boolean }>;
  toggleReplyVote(
    replyId: string,
    userId: string,
  ): Promise<{ upvotes: number; userHasVoted: boolean }>;
  setReplyVerified(replyId: string, verified: boolean): Promise<void>;
  report(target: "thread" | "reply", id: string, reason: string): Promise<void>;
  deletePost(target: "thread" | "reply", id: string): Promise<void>;
  /** Report counts (teachers/admins only see data; others get an empty map). */
}

export const MAX_ATTACHMENTS = 3;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_DOC_BYTES = 10 * 1024 * 1024;
export const ALLOWED_MIME: Record<string, "image" | "document"> = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "image/gif": "image",
  "application/pdf": "document",
};

/** Files picked by the composer, kept in memory until the post is submitted. */
export const pendingFiles = new Map<string, File>();

const BUCKET = "discussion-media";

type ThreadRow = {
  id: string;
  title: string;
  body: string;
  kind: string;
  discipline: string;
  level: string;
  author_id: string;
  author_name: string;
  author_role: string;
  attached_topic_id: string | null;
  attached_summary: string | null;
  attached_metrics: Json | null;
  attachments: Json | null;
  upvotes: number;
  reply_count: number;
  pro_count: number;
  con_count: number;
  has_verified: boolean;
  report_count: number;
  created_at: string;
};
type PostRow = {
  id: string;
  thread_id: string;
  author_id: string;
  author_name: string;
  author_role: string;
  stance: string;
  body: string;
  attached_topic_id: string | null;
  attached_summary: string | null;
  attachments: Json | null;
  upvotes: number;
  is_verified: boolean;
  report_count: number;
  created_at: string;
};

function lab(
  topic: string | null,
  summary: string | null,
  metrics?: Json | null,
): AttachedLabSnapshot | undefined {
  if (!topic) return undefined;
  return {
    topicId: topic as AttachedLabSnapshot["topicId"],
    capturedSummary: summary ?? undefined,
    capturedMetrics: Array.isArray(metrics) ? (metrics as unknown as MetricSnapshot[]) : undefined,
  };
}

function atts(j: Json | null): DiscussionMediaAttachment[] | undefined {
  return Array.isArray(j) && j.length ? (j as unknown as DiscussionMediaAttachment[]) : undefined;
}

function mapThread(r: ThreadRow, voted: Set<string>): DiscussionThread {
  return {
    id: r.id,
    title: r.title,
    body: r.body,
    kind: (r.kind === "debate" ? "debate" : "question") as ThreadKind,
    discipline: r.discipline as DiscussionThread["discipline"],
    level: r.level as DiscussionThread["level"],
    authorId: r.author_id,
    authorName: r.author_name,
    authorRole: r.author_role === "mentor" ? "mentor" : "student",
    attachedLab: lab(r.attached_topic_id, r.attached_summary, r.attached_metrics),
    attachments: atts(r.attachments),
    upvotes: r.upvotes,
    userHasVoted: voted.has(r.id),
    replyCount: r.reply_count,
    proCount: r.pro_count,
    conCount: r.con_count,
    hasVerifiedAnswer: r.has_verified,
    reportCount: r.report_count,
    createdAt: r.created_at,
  };
}

function mapPost(r: PostRow, voted: Set<string>): DiscussionReply {
  return {
    id: r.id,
    threadId: r.thread_id,
    authorId: r.author_id,
    authorName: r.author_name,
    authorRole: r.author_role === "mentor" ? "mentor" : "student",
    stance: (["pro", "con"].includes(r.stance) ? r.stance : "neutral") as ReplyStance,
    body: r.body,
    attachedLab: lab(r.attached_topic_id, r.attached_summary),
    attachments: atts(r.attachments),
    upvotes: r.upvotes,
    userHasVoted: voted.has(r.id),
    isVerified: r.is_verified,
    reportCount: r.report_count,
    createdAt: r.created_at,
  };
}

function fail(error: { message: string } | null, fallback: string): never {
  throw new Error(error?.message || fallback);
}

async function votedSet(
  userId: string | null,
  type: "thread" | "reply",
  ids: string[],
): Promise<Set<string>> {
  if (!userId || ids.length === 0) return new Set();
  const { data } = await supabase
    .from("discussion_votes")
    .select("target_id")
    .eq("user_id", userId)
    .eq("target_type", type)
    .in("target_id", ids);
  return new Set((data ?? []).map((v) => v.target_id));
}

function safeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-80) || "file";
}

/** Uploads pending files to the user's own folder and returns attachments with public URLs. */
async function uploadAll(list?: DiscussionMediaAttachment[]): Promise<Json | null> {
  if (!list || list.length === 0) return null;
  if (list.length > MAX_ATTACHMENTS)
    throw new Error(`You can attach up to ${MAX_ATTACHMENTS} files.`);
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) throw new Error("Sign in to attach files.");
  const out: DiscussionMediaAttachment[] = [];
  for (const a of list) {
    const file = pendingFiles.get(a.id);
    if (!file) throw new Error(`"${a.name}" is no longer available. Please attach it again.`);
    const kind = ALLOWED_MIME[file.type];
    if (!kind) throw new Error(`"${a.name}" must be a photo (JPG, PNG, WebP, GIF) or a PDF.`);
    if (file.size > (kind === "image" ? MAX_IMAGE_BYTES : MAX_DOC_BYTES)) {
      throw new Error(`"${a.name}" is too large.`);
    }
    const path = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName(file.name)}`;
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) fail(error, "Upload failed. Please try again.");
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    out.push({
      id: a.id,
      name: file.name.slice(0, 200),
      mimeType: file.type,
      sizeBytes: file.size,
      kind,
      url: data.publicUrl,
    });
  }
  for (const a of list) pendingFiles.delete(a.id);
  return out as unknown as Json;
}

function likeSafe(s: string): string {
  return s
    .replace(/[\\%_,()*"]/g, " ")
    .trim()
    .slice(0, 80);
}

export class SupabaseDiscussionRepository implements DiscussionRepository {
  async listThreads(params: ThreadFilterParams, uid: string | null): Promise<DiscussionThread[]> {
    let q = supabase.from("discussion_threads").select("*").limit(100);
    if (params.discipline && params.discipline !== "All") q = q.eq("discipline", params.discipline);
    if (params.level && params.level !== "All") q = q.eq("level", params.level);
    if (params.kind && params.kind !== "all") q = q.eq("kind", params.kind);
    if (params.topicIdFilter) q = q.eq("attached_topic_id", params.topicIdFilter);
    const s = likeSafe(params.search ?? "");
    if (s) q = q.or(`title.ilike.%${s}%,body.ilike.%${s}%`);
    switch (params.sort ?? "top") {
      case "newest":
        q = q.order("created_at", { ascending: false });
        break;
      case "debated":
        q = q.order("reply_count", { ascending: false }).order("upvotes", { ascending: false });
        break;
      case "verified":
        q = q.order("has_verified", { ascending: false }).order("upvotes", { ascending: false });
        break;
      default:
        q = q.order("upvotes", { ascending: false }).order("created_at", { ascending: false });
    }
    const { data, error } = await q;
    if (error) fail(error, "Unable to load discussions.");
    const rows = (data ?? []) as ThreadRow[];
    const voted = await votedSet(
      uid,
      "thread",
      rows.map((r) => r.id),
    );
    return rows.map((r) => mapThread(r, voted));
  }

  async getThreadDetail(threadId: string, uid: string | null): Promise<ThreadDetail | null> {
    const { data: t, error } = await supabase
      .from("discussion_threads")
      .select("*")
      .eq("id", threadId)
      .maybeSingle();
    if (error) fail(error, "Unable to load this discussion.");
    if (!t) return null;
    const { data: posts, error: e2 } = await supabase
      .from("discussion_posts")
      .select("*")
      .eq("thread_id", threadId)
      .order("is_verified", { ascending: false })
      .order("upvotes", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(300);
    if (e2) fail(e2, "Unable to load replies.");
    const rows = (posts ?? []) as PostRow[];
    const [tv, pv] = await Promise.all([
      votedSet(uid, "thread", [threadId]),
      votedSet(
        uid,
        "reply",
        rows.map((r) => r.id),
      ),
    ]);
    const authorIds = [...new Set([(t as ThreadRow).author_id, ...rows.map((r) => r.author_id)])];
    const reputation: Record<string, number> = {};
    const { data: rep } = await supabase.rpc("discussion_reputation", { _ids: authorIds });
    (rep ?? []).forEach((r) => {
      reputation[r.author_id] = r.points;
    });
    return {
      thread: mapThread(t as ThreadRow, tv),
      replies: rows.map((r) => mapPost(r, pv)),
      reputation,
    };
  }

  async createThread(input: CreateThreadInput): Promise<DiscussionThread> {
    const attachments = await uploadAll(input.attachments);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Sign in to post.");
    const { data, error } = await supabase
      .from("discussion_threads")
      .insert({
        // author_* and counters are overwritten by the database; these are placeholders.
        author_id: u.user.id,
        author_name: "-",
        title: input.title.trim(),
        body: input.body.trim(),
        kind: input.kind,
        discipline: input.discipline,
        level: input.level,
        attached_topic_id: input.attachedLab?.topicId ?? null,
        attached_summary: input.attachedLab?.capturedSummary?.slice(0, 1000) ?? null,
        attached_metrics: (input.attachedLab?.capturedMetrics?.slice(0, 12) ?? null) as Json | null,
        attachments,
      })
      .select("*")
      .single();
    if (error) fail(error, "Could not post. Please try again.");
    return mapThread(data as ThreadRow, new Set());
  }

  async createReply(input: CreateReplyInput): Promise<DiscussionReply> {
    const attachments = await uploadAll(input.attachments);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Sign in to reply.");
    const { data, error } = await supabase
      .from("discussion_posts")
      .insert({
        author_id: u.user.id,
        author_name: "-",
        thread_id: input.threadId,
        stance: input.stance,
        body: input.body.trim(),
        attached_topic_id: input.attachedLab?.topicId ?? null,
        attached_summary: input.attachedLab?.capturedSummary?.slice(0, 1000) ?? null,
        attachments,
      })
      .select("*")
      .single();
    if (error) fail(error, "Could not reply. Please try again.");
    return mapPost(data as PostRow, new Set());
  }

  private async toggleVote(type: "thread" | "reply", id: string, userId: string) {
    const { data: existing, error } = await supabase
      .from("discussion_votes")
      .select("id")
      .eq("user_id", userId)
      .eq("target_type", type)
      .eq("target_id", id)
      .maybeSingle();
    if (error) fail(error, "Could not vote.");
    if (existing) {
      const { error: e } = await supabase.from("discussion_votes").delete().eq("id", existing.id);
      if (e) fail(e, "Could not remove vote.");
    } else {
      const { error: e } = await supabase
        .from("discussion_votes")
        .insert({ user_id: userId, target_type: type, target_id: id });
      if (e) fail(e, "Could not vote.");
    }
    const table = type === "thread" ? "discussion_threads" : "discussion_posts";
    const { data } = await supabase.from(table).select("upvotes").eq("id", id).maybeSingle();
    return { upvotes: data?.upvotes ?? 0, userHasVoted: !existing };
  }

  toggleThreadVote(threadId: string, userId: string) {
    return this.toggleVote("thread", threadId, userId);
  }
  toggleReplyVote(replyId: string, userId: string) {
    return this.toggleVote("reply", replyId, userId);
  }

  async setReplyVerified(replyId: string, verified: boolean): Promise<void> {
    const { error } = await supabase.rpc("verify_discussion_reply", {
      _reply_id: replyId,
      _verified: verified,
    });
    if (error) fail(error, "Could not update verification.");
  }

  async report(target: "thread" | "reply", id: string, reason: string): Promise<void> {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Sign in to report.");
    const { error } = await supabase.from("discussion_reports").insert({
      reporter_id: u.user.id,
      target_type: target,
      target_id: id,
      reason: reason.slice(0, 300),
    });
    if (error) {
      if (error.code === "23505") return; // already reported by this user
      fail(error, "Could not send report.");
    }
  }

  async deletePost(target: "thread" | "reply", id: string): Promise<void> {
    const table = target === "thread" ? "discussion_threads" : "discussion_posts";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) fail(error, "Could not delete.");
  }
}

export const discussionRepository: DiscussionRepository = new SupabaseDiscussionRepository();
