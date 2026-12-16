import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { brand } from "@/lib/brand";
import { DiscussionHub } from "@/lab/components/discussion/DiscussionHub";
import { saveObservation, takeDiscussHandoff } from "@/lab/labStore";
import type { AttachedLabSnapshot, DiscussionUser } from "@/lab/types/discussion";
import type { TopicId } from "@/lab/types/science";

export const Route = createFileRoute("/lab/discussion")({
  head: () => ({
    meta: [
      { title: "Discussion Hub — CreaLab | CreaVerse" },
      {
        name: "description",
        content:
          "Ask science and computing questions, debate with evidence, and attach simulations. Mentors can mark answers as verified and the community endorses the best ones.",
      },
      { property: "og:title", content: "Discussion Hub — CreaLab — CreaVerse" },
      { property: "og:url", content: `${brand.siteUrl}/lab/discussion` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${brand.siteUrl}/lab/discussion` }],
  }),
  component: DiscussionPage,
});

function DiscussionPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [handoff, setHandoff] = useState<AttachedLabSnapshot | null>(null);

  // Guests keep the snapshot until they sign in; it is only consumed for a signed-in user.
  const signedIn = Boolean(user);
  useEffect(() => {
    if (signedIn) setHandoff(takeDiscussHandoff());
  }, [signedIn]);

  const currentUser: DiscussionUser | null = useMemo(() => {
    if (!user) return null;
    const role = profile?.role;
    return {
      id: user.id,
      displayName: profile?.username || profile?.full_name || "Student",
      role: role === "teacher" || role === "admin" ? "mentor" : "student",
      isAdmin: role === "admin",
      levelBadge: "Matric / High School",
    };
  }, [user, profile]);

  const requireSignIn = useCallback(
    () => navigate({ to: "/auth", search: { mode: "signin" } }),
    [navigate],
  );
  const clearHandoff = useCallback(() => setHandoff(null), []);

  return (
    <DiscussionHub
      currentUser={currentUser}
      onRequireSignIn={requireSignIn}
      initialAttachment={currentUser ? handoff : null}
      onClearInitialAttachment={clearHandoff}
      onOpenInCreaLab={(id: TopicId) => navigate({ to: "/lab", search: { topic: id } })}
      onSaveObservation={(summary, metrics) => saveObservation(summary, metrics)}
    />
  );
}
