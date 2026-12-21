import type { DiscussionThread, ThreadFilterParams } from "../types/discussion";

/** Applies the hub's filters and sort order to threads that are already loaded. */
export function filterThreads(
  threads: DiscussionThread[],
  params: ThreadFilterParams,
): DiscussionThread[] {
  const text = (params.search ?? "").trim().toLowerCase();
  const list = threads.filter((t) => {
    if (params.discipline && params.discipline !== "All" && t.discipline !== params.discipline)
      return false;
    if (params.level && params.level !== "All" && t.level !== params.level) return false;
    if (params.kind && params.kind !== "all" && t.kind !== params.kind) return false;
    if (params.topicIdFilter && t.attachedLab?.topicId !== params.topicIdFilter) return false;
    if (text && !t.title.toLowerCase().includes(text) && !t.body.toLowerCase().includes(text))
      return false;
    return true;
  });
  const newest = (a: DiscussionThread, b: DiscussionThread) =>
    b.createdAt.localeCompare(a.createdAt);
  switch (params.sort ?? "top") {
    case "newest":
      return list.sort(newest);
    case "debated":
      return list.sort((a, b) => b.replyCount - a.replyCount || b.upvotes - a.upvotes);
    case "verified":
      return list.sort(
        (a, b) =>
          Number(b.hasVerifiedAnswer) - Number(a.hasVerifiedAnswer) || b.upvotes - a.upvotes,
      );
    default:
      return list.sort((a, b) => b.upvotes - a.upvotes || newest(a, b));
  }
}
