import { Link } from "@tanstack/react-router";
import { FlaskConical, MessagesSquare } from "lucide-react";

/** The two sections of CreaLab: the Virtual Lab (simulations) and the Discussion Hub. */
export function LabSwitch({ active }: { active: "lab" | "discussion" }) {
  const base =
    "inline-flex items-center gap-2 rounded-full px-5 py-1.5 text-sm font-medium transition";
  const on = "bg-primary text-primary-foreground";
  const off = "text-muted-foreground hover:text-foreground";
  return (
    <nav
      aria-label="CreaLab sections"
      className="inline-flex rounded-full border border-border bg-card p-1"
    >
      <Link
        to="/lab"
        aria-current={active === "lab" ? "page" : undefined}
        className={`${base} ${active === "lab" ? on : off}`}
      >
        <FlaskConical className="h-4 w-4" /> Virtual Lab
      </Link>
      <Link
        to="/lab/discussion"
        aria-current={active === "discussion" ? "page" : undefined}
        className={`${base} ${active === "discussion" ? on : off}`}
      >
        <MessagesSquare className="h-4 w-4" /> Discussion Hub
      </Link>
    </nav>
  );
}
