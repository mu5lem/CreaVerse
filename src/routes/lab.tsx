import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NotebookPen } from "lucide-react";
import { DashboardHeader } from "@/components/DashboardHeader";
import { BackButton } from "@/components/BackButton";
import { LabSwitch } from "@/components/LabSwitch";
import { useAuth } from "@/hooks/useAuth";
import { brand } from "@/lib/brand";
import type { Subject } from "@/lib/mentor-data";
import { StudyNotesDrawer } from "@/lab/components/StudyNotesDrawer";
import {
  clearObservations,
  syncNotesForUser,
  deleteObservation,
  stashDiscussHandoff,
  useObservations,
} from "@/lab/labStore";
import type { AttachedLabSnapshot } from "@/lab/types/discussion";
import type { CreaLabAiContextPayload, Discipline, TopicId } from "@/lab/types/science";
import "@/lab/lab.css";

export const Route = createFileRoute("/lab")({
  head: () => ({
    meta: [
      { title: "CreaLab — Virtual Science & Computing Lab | CreaVerse" },
      {
        name: "description",
        content:
          "Free interactive simulations for physics, chemistry, biology, mathematics, astronomy and computer science, plus a Discussion Hub for questions and debates.",
      },
      { property: "og:title", content: "CreaLab — CreaVerse" },
      {
        property: "og:description",
        content: "About 1,000 free interactive simulations and a student Discussion Hub.",
      },
      { property: "og:url", content: `${brand.siteUrl}/lab` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${brand.siteUrl}/lab` }],
  }),
  component: LabLayout,
});

const SUBJECT_FOR: Record<Discipline, Subject> = {
  Physics: "Physics",
  Chemistry: "Chemistry",
  Biology: "Science",
  Mathematics: "Math",
  Astronomy: "Science",
  "Computer Science": "CS",
};

function mentorPrompt(p: CreaLabAiContextPayload): string {
  const readings = p.liveMetrics
    .slice(0, 4)
    .map((m) => `${m.label} ${m.value}${m.unit ? " " + m.unit : ""}`)
    .join(", ");
  const base = `I'm using the "${p.title}" simulation in CreaLab (${p.equation}).`;
  const tail = readings ? ` My readings: ${readings}.` : "";
  return `${base}${tail} Explain what I'm seeing and why.`.slice(0, 500);
}

function LabLayout() {
  const { profile, signOut, user } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const active = path.startsWith("/lab/discussion") ? "discussion" : "lab";
  const notes = useObservations();
  const [notesOpen, setNotesOpen] = useState(false);

  const uid = user?.id ?? null;
  useEffect(() => {
    void syncNotesForUser(uid);
  }, [uid]);

  // Simulation → Discussion Hub: carry the snapshot over and open the composer there.
  useEffect(() => {
    const onDiscuss = (e: Event) => {
      const snap = (e as CustomEvent<AttachedLabSnapshot>).detail;
      if (!snap?.topicId) return;
      stashDiscussHandoff(snap);
      navigate({ to: "/lab/discussion" });
      window.scrollTo({ top: 0 });
    };
    // Simulation → AI Mentor: prefill the question box (never sent automatically).
    const onAi = (e: Event) => {
      const p = (e as CustomEvent<CreaLabAiContextPayload>).detail;
      if (!p?.topicId) return;
      navigate({
        to: "/mentor",
        search: { subject: SUBJECT_FOR[p.discipline] ?? "Science", prompt: mentorPrompt(p) },
      });
    };
    window.addEventListener("crealab:discuss-lab", onDiscuss);
    window.addEventListener("crealab:ai-context", onAi);
    return () => {
      window.removeEventListener("crealab:discuss-lab", onDiscuss);
      window.removeEventListener("crealab:ai-context", onAi);
    };
  }, [navigate]);

  return (
    <div className="crealab-root min-h-screen bg-background">
      <DashboardHeader
        title="CreaLab"
        role={profile?.role}
        email={profile?.email}
        onSignOut={signOut}
      />
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-6">
        <BackButton to="/" />
      </div>
      <main className="mx-auto max-w-[1380px] px-4 sm:px-6 pb-16 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <LabSwitch active={active} />
          <button
            type="button"
            onClick={() => setNotesOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
          >
            <NotebookPen className="h-4 w-4" /> Study Notes
            {notes.length > 0 && (
              <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">
                {notes.length}
              </span>
            )}
          </button>
        </div>
        <Outlet />
      </main>
      <StudyNotesDrawer
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        observations={notes}
        onDeleteObservation={deleteObservation}
        onClearAll={clearObservations}
        onJumpToTopic={(id: TopicId) => {
          setNotesOpen(false);
          navigate({ to: "/lab", search: { topic: id } });
        }}
      />
    </div>
  );
}
