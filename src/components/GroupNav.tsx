import { Link } from "@tanstack/react-router";
import {
  Bot,
  GraduationCap,
  Compass,
  Flower2,
  FlaskConical,
  MessagesSquare,
  Library,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

/** Main features: CreaSchool, CreaLab and the Discussion Hub, plus a small Extras box. */
export function GroupNav(_props: { role?: string }) {
  return (
    <nav aria-label="Main features" className="mb-10 grid gap-4 lg:grid-cols-5">
      <section className="min-w-0 rounded-lg border border-border bg-card p-5 lg:col-span-2 sm:p-6">
        <GraduationCap className="mb-4 h-7 w-7 text-ember" />
        <h2 className="break-words font-display text-2xl text-foreground">CreaSchool</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/mentor">
              <Bot />
              AI Mentor
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/classroom">
              <GraduationCap />
              Classroom
            </Link>
          </Button>
        </div>
      </section>
      <Link
        to="/lab"
        className="group min-w-0 rounded-lg border border-border bg-card p-5 transition-colors hover:bg-secondary sm:p-6"
      >
        <FlaskConical className="mb-4 h-7 w-7 text-ember" />
        <h2 className="flex items-center justify-between gap-2 font-display text-xl text-foreground">
          CreaLab
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">About 1,000 interactive simulations</p>
      </Link>
      <Link
        to="/lab/discussion"
        className="group min-w-0 rounded-lg border border-border bg-card p-5 transition-colors hover:bg-secondary sm:p-6"
      >
        <MessagesSquare className="mb-4 h-7 w-7 text-ember" />
        <h2 className="flex items-center justify-between gap-2 font-display text-xl text-foreground">
          Discussion Hub
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">Questions and debates</p>
      </Link>
      <ExtrasBox />
    </nav>
  );
}

/** Small box that holds the less-used features. */
export function ExtrasBox() {
  const row =
    "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground transition-colors hover:bg-secondary";
  return (
    <section
      aria-label="Extras"
      className="min-w-0 rounded-lg border border-dashed border-border bg-secondary/40 p-4"
    >
      <h2 className="mb-2 flex items-center gap-2 font-display text-base text-foreground">
        <Sparkles className="h-4 w-4 text-ember" /> Extras
      </h2>
      <ul className="space-y-0.5">
        <li>
          <Link to="/mind-garden" search={{ tab: "journal" }} className={row}>
            <Flower2 className="h-4 w-4 text-muted-foreground" /> CreaMind
          </Link>
        </li>
        <li>
          <Link to="/academy" className={row}>
            <Library className="h-4 w-4 text-muted-foreground" /> Academy
          </Link>
        </li>
        <li>
          <Link to="/outreach" search={{ tab: "opportunities", q: "" }} className={row}>
            <Compass className="h-4 w-4 text-muted-foreground" /> Outreach
          </Link>
        </li>
      </ul>
    </section>
  );
}
