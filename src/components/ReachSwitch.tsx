import { Link } from "@tanstack/react-router";
import { BookOpen, Compass } from "lucide-react";

/** The two sections of the Academy and Outreach area: Academy (learn) and Outreach (opportunities, contests, community). */
export function ReachSwitch({ active }: { active: "academy" | "outreach" }) {
  const base =
    "inline-flex items-center gap-2 rounded-full px-5 py-1.5 text-sm font-medium transition";
  const on = "bg-primary text-primary-foreground";
  const off = "text-muted-foreground hover:text-foreground";
  return (
    <nav
      aria-label="Academy and Outreach sections"
      className="mb-6 inline-flex rounded-full border border-border bg-card p-1"
    >
      <Link
        to="/academy"
        aria-current={active === "academy" ? "page" : undefined}
        className={`${base} ${active === "academy" ? on : off}`}
      >
        <BookOpen className="h-4 w-4" /> Academy
      </Link>
      <Link
        to="/outreach"
        search={{ tab: "opportunities", q: "" }}
        aria-current={active === "outreach" ? "page" : undefined}
        className={`${base} ${active === "outreach" ? on : off}`}
      >
        <Compass className="h-4 w-4" /> Outreach
      </Link>
    </nav>
  );
}
