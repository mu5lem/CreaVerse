import { brand } from "@/lib/brand";
import { ROLE_HOME } from "@/lib/home-hint";
import type { Role } from "@/hooks/useAuth";
import { BookLogo } from "./BookLogo";
import { FeedbackButton } from "./FeedbackButton";
import { NotificationsBell } from "./NotificationsBell";
import { PwaStatus } from "./PwaStatus";
import { RefreshButton } from "./RefreshButton";
import { NotesButton } from "./NotesButton";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, Settings } from "lucide-react";

const iconButton =
  "press inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-secondary";

export function DashboardHeader({
  title,
  role,
  email,
}: {
  title: string;
  role?: string;
  email?: string;
}) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const home = role ? (ROLE_HOME[role as Role] ?? "/student/dashboard") : "/";
  // On the user's home dashboard there is nothing to exit to; anywhere deeper
  // (a feature or section) an "Exit" icon returns to home. Sign out lives in Settings.
  const atHome = pathname === home || pathname === `${home}/`;

  return (
    <header className="border-b border-border bg-[var(--color-parchment)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <BookLogo size={32} className="shrink-0 text-[var(--color-ink)] sm:h-9 sm:w-9" />
          <div className="min-w-0">
            <div className="truncate font-display text-lg leading-tight text-foreground sm:text-xl">
              {title}
            </div>
            <p className="hidden truncate text-[11px] font-medium italic tracking-wide text-muted-foreground sm:block sm:text-xs">
              {brand.tagline}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          {role && (
            <div className="hidden text-right md:block">
              <div className="max-w-[180px] truncate text-sm text-foreground">{email}</div>
              <div className="text-xs uppercase tracking-wider text-[var(--color-ember)]">
                {role}
              </div>
            </div>
          )}
          <PwaStatus />
          {role && <RefreshButton className={iconButton} />}
          <NotesButton className={iconButton} />
          {role && <NotificationsBell />}
          {role && <FeedbackButton />}
          <Link to="/settings" aria-label="Settings" title="Settings" className={iconButton}>
            <Settings className="h-4 w-4" />
          </Link>
          {role && !atHome && (
            <button
              onClick={() => navigate({ to: home })}
              aria-label="Exit to dashboard"
              title="Exit to dashboard"
              className={iconButton}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          {!role && (
            <>
              <Link
                to="/auth"
                search={{ mode: "signin" }}
                className="rounded-full px-1.5 py-2 text-[10px] font-medium text-foreground transition hover:bg-secondary sm:px-3 sm:text-sm"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="rounded-full bg-primary px-2 py-2 text-[10px] font-medium text-primary-foreground transition hover:opacity-90 sm:px-4 sm:text-sm"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
