import { Discipline, EducationLevel, MetricSnapshot, TopicId } from "./science";

export type UserRole = "student" | "mentor";

export type DiscussionDiscipline = "General" | Discipline;
export type DiscussionLevel = "General" | EducationLevel;
export type DiscussionDisciplineFilter = "All" | DiscussionDiscipline;
export type DiscussionLevelFilter = "All" | DiscussionLevel;

export interface DiscussionUser {
  id: string;
  displayName: string;
  role: UserRole;
  levelBadge: EducationLevel;
  /** Admins can delete any post and see report counts. */
  isAdmin?: boolean;
}

export type ThreadKind = "debate" | "question";

export type ReplyStance = "pro" | "con" | "neutral";

export type DiscussionMediaKind = "image" | "document";

export interface DiscussionMediaAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  kind: DiscussionMediaKind;
  url: string;
  durationSec?: number;
}

export interface AttachedLabSnapshot {
  topicId: TopicId;
  capturedSummary?: string;
  capturedMetrics?: MetricSnapshot[];
}

export interface DiscussionReply {
  id: string;
  threadId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  stance: ReplyStance;
  body: string;
  attachedLab?: AttachedLabSnapshot;
  attachments?: DiscussionMediaAttachment[];
  upvotes: number;
  userHasVoted: boolean;
  isVerified: boolean;
  reportCount?: number;
  createdAt: string;
}

export interface DiscussionThread {
  id: string;
  title: string;
  body: string;
  kind: ThreadKind;
  discipline: DiscussionDiscipline;
  level: DiscussionLevel;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  attachedLab?: AttachedLabSnapshot;
  attachments?: DiscussionMediaAttachment[];
  upvotes: number;
  userHasVoted: boolean;
  replyCount: number;
  proCount: number;
  conCount: number;
  hasVerifiedAnswer: boolean;
  reportCount?: number;
  createdAt: string;
}

export interface ThreadDetail {
  thread: DiscussionThread;
  replies: DiscussionReply[];
  /** Reputation points per author id (upvotes earned, plus mentor verifications). */
  reputation?: Record<string, number>;
}

export type ThreadSortOrder = "top" | "debated" | "newest" | "verified";

export interface ThreadFilterParams {
  discipline?: DiscussionDisciplineFilter;
  level?: DiscussionLevelFilter;
  kind?: "all" | ThreadKind;
  search?: string;
  sort?: ThreadSortOrder;
  topicIdFilter?: TopicId | "";
}

export interface CreateThreadInput {
  title: string;
  body: string;
  kind: ThreadKind;
  discipline: DiscussionDiscipline;
  level: DiscussionLevel;
  attachedLab?: AttachedLabSnapshot;
  attachments?: DiscussionMediaAttachment[];
  author: DiscussionUser;
}

export interface CreateReplyInput {
  threadId: string;
  stance: ReplyStance;
  body: string;
  attachedLab?: AttachedLabSnapshot;
  attachments?: DiscussionMediaAttachment[];
  author: DiscussionUser;
}
