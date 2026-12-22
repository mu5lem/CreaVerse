import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { AcademyBrowser } from "@/components/AcademyBrowser";
import { DashboardHeader } from "@/components/DashboardHeader";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ExternalLink, Star } from "lucide-react";

const directoryQuery = queryOptions({
  queryKey: ["outreach-directory"],
  queryFn: async () => {
    const [o, c, community] = await Promise.all([
      import("@/lib/opportunities-data"),
      import("@/lib/contests-data"),
      import("@/lib/community-data"),
    ]);
    return {
      opportunities: o.opportunities.map((x) => ({
        id: x.id,
        name: x.name,
        description: x.description,
        link: x.link,
        type: x.type,
        country: x.country,
        detail: x.location,
        platform: "",
        deadline: x.deadline ?? null,
        dates: x.dates ?? "",
        verified: x.verified ?? "",
      })),
      contests: c.contests.map((x) => ({
        id: x.id,
        name: x.name,
        description: x.description,
        link: x.link,
        type: x.category,
        country: x.scope,
        detail: "",
        platform: "",
        deadline: x.deadline ?? null,
        dates: x.dates ?? "",
        verified: x.verified ?? "",
      })),
      community: community.communities.map((x) => ({
        id: x.url,
        name: x.name,
        description: x.desc,
        link: x.url,
        type: "Community",
        country: "",
        detail: "",
        platform: new URL(x.url).hostname,
        deadline: null as string | null,
        dates: "",
        verified: "",
      })),
    };
  },
  staleTime: Infinity,
});

const TAB_LABEL: Record<string, string> = {
  learn: "Learn",
  saved: "Saved",
  opportunities: "Opportunities",
  contests: "Contests",
  community: "Community",
};

export const Route = createFileRoute("/outreach")({
  validateSearch: (s: Record<string, unknown>) => ({
    tab:
      (["learn", "opportunities", "contests", "community", "saved"] as const).find(
        (t) => t === s.tab,
      ) ?? "opportunities",
    q: typeof s.q === "string" ? s.q.slice(0, 100) : "",
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(directoryQuery),
  head: () => ({
    meta: [
      { title: "Outreach — Learn, Opportunities, Contests & Community | CreaVerse" },
      {
        name: "description",
        content:
          "Free learning pathways, Pakistani and global scholarships, universities, contests and learning communities in CreaVerse Outreach.",
      },
      { property: "og:title", content: "Outreach — CreaVerse" },
      {
        property: "og:description",
        content: "Learn, Opportunities, Contests and Community in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <p role="alert" className="p-6">
      Outreach could not load. Please try again.
    </p>
  ),
  notFoundComponent: () => <p className="p-6">Directory not found.</p>,
  component: OutreachPage,
});

const tabs = ["learn", "opportunities", "contests", "community", "saved"] as const;
type Group = "opportunities" | "contests" | "community";
const SAVED_KEY = "creaverse:outreach-saved";

function readSaved(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

interface Entry {
  id: string;
  name: string;
  description: string;
  link: string;
  type: string;
  country: string;
  detail: string;
  platform: string;
  deadline: string | null;
  dates: string;
  verified: string;
}

const daysLeft = (deadline: string | null) =>
  deadline ? Math.ceil((Date.parse(deadline) - Date.now()) / 86400000) : null;

function OutreachCard({
  entry,
  saved,
  onToggleSaved,
}: {
  entry: Entry;
  saved: boolean;
  onToggleSaved: () => void;
}) {
  const days = daysLeft(entry.deadline);
  const status =
    days === null
      ? null
      : days < 0
        ? "Closed"
        : days <= 14
          ? `Closes in ${days} day${days === 1 ? "" : "s"}`
          : "Open";
  return (
    <div
      className={`relative rounded-lg border bg-card transition-colors hover:border-ember ${
        days !== null && days < 0 ? "border-border opacity-70" : "border-border"
      }`}
    >
      <button
        type="button"
        onClick={onToggleSaved}
        aria-label={saved ? "Remove from saved" : "Save for later"}
        aria-pressed={saved}
        title={saved ? "Remove from saved" : "Save for later"}
        className="absolute right-3 top-3 rounded-full p-1.5 text-muted-foreground transition hover:text-foreground"
      >
        <Star
          className={`h-4 w-4 ${saved ? "fill-[var(--color-ember)] text-[var(--color-ember)]" : ""}`}
        />
      </button>
      <a href={entry.link} target="_blank" rel="noopener noreferrer" className="block p-5 pr-12">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded bg-accent/15 px-2 py-1 text-foreground">{entry.type}</span>
          <span className="py-1 text-muted-foreground">{entry.country}</span>
        </div>
        <h2 className="mt-3 break-words font-display text-lg text-foreground">{entry.name}</h2>
        {entry.detail && <p className="mt-1 text-xs text-muted-foreground">{entry.detail}</p>}
        <p className="mt-2 text-sm text-muted-foreground">{entry.description}</p>
        {entry.dates && (
          <p className="mt-3 rounded bg-muted px-3 py-2 text-xs text-foreground">
            {status && (
              <strong
                className={`mr-1 ${days !== null && days >= 0 && days <= 14 ? "text-[var(--color-ember)]" : ""}`}
              >
                {status}:
              </strong>
            )}
            {entry.dates}
            {entry.verified && (
              <span className="ml-1 text-muted-foreground">(checked {entry.verified})</span>
            )}
          </p>
        )}
        <ExternalLink className="mt-4 h-4 w-4 text-ember" />
      </a>
    </div>
  );
}

function OutreachPage() {
  const { profile } = useAuth();
  const { data } = useSuspenseQuery(directoryQuery);
  const { tab, q } = Route.useSearch();
  const active = tab;
  const navigate = useNavigate({ from: "/outreach" });
  const [draft, setDraft] = useState(q);
  const [country, setCountry] = useState("all");
  const [type, setType] = useState("all");
  const [platform, setPlatform] = useState("all");
  const [limit, setLimit] = useState(24);
  const [sort, setSort] = useState("default");
  const [showClosed, setShowClosed] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    setSaved(readSaved());
  }, []);
  const toggleSaved = (key: string) => {
    setSaved((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable: the star works until the page closes */
      }
      return next;
    });
  };
  useEffect(() => {
    setDraft(q);
  }, [q]);
  useEffect(() => {
    if (draft === q) return;
    const timer = setTimeout(() => {
      navigate({ search: (prev) => ({ ...prev, q: draft }), replace: true });
    }, 250);
    return () => clearTimeout(timer);
  }, [draft, q, navigate]);
  useEffect(() => {
    setLimit(24);
  }, [active, q, country, type, platform, sort, showClosed]);
  useEffect(() => {
    setCountry("all");
    setType("all");
    setPlatform("all");
  }, [active]);

  // Every entry tagged with its group, so one list can serve any tab (and the Saved tab).
  const all = useMemo(
    () =>
      (["opportunities", "contests", "community"] as const).flatMap((g) =>
        data[g].map((e) => ({ ...e, group: g as Group, key: `${g}:${e.id}` })),
      ),
    [data],
  );
  const text = q.trim().toLowerCase();
  const matches = (x: Entry) =>
    !text || `${x.name} ${x.description} ${x.detail}`.toLowerCase().includes(text);
  const isClosed = (x: Entry) => {
    const d = daysLeft(x.deadline);
    return d !== null && d < 0;
  };
  const inTab = (x: (typeof all)[number]) =>
    active === "saved" ? saved.includes(x.key) : active === x.group;

  const counts = useMemo(() => {
    const c: Record<string, number> = { saved: saved.length };
    for (const g of ["opportunities", "contests", "community"] as const)
      c[g] = all.filter((x) => x.group === g && matches(x)).length;
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, saved, text]);

  const inScope = all.filter((x) => inTab(x) && matches(x));
  const closedCount = inScope.filter(isClosed).length;
  const filtered = inScope
    .filter(
      (x) =>
        (showClosed || active === "saved" || !isClosed(x)) &&
        (country === "all" || x.country === country) &&
        (type === "all" || x.type === type) &&
        (platform === "all" || x.platform === platform),
    )
    .sort((a, b) => {
      if (sort !== "closing") return 0;
      const key = (x: Entry) => {
        const t = x.deadline ? Date.parse(x.deadline) : Infinity;
        return t < Date.now() ? Infinity : t;
      };
      return key(a) - key(b);
    });
  const group = active === "learn" || active === "saved" ? null : active;
  const tabEntries = group ? data[group] : [];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Outreach" role={profile?.role} email={profile?.email} />
      <div className="mx-auto max-w-6xl px-6 py-6">
        <BackButton />
      </div>
      <main className="mx-auto max-w-6xl px-6 pb-16">
        <h1 className="font-display text-4xl text-foreground">Outreach</h1>
        <p className="mt-2 text-muted-foreground">
          Learn for free, find scholarships and contests, and join communities. Tap the star to save
          anything for later.
        </p>
        <nav aria-label="Outreach tabs" className="my-5 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Button asChild variant={active === t ? "default" : "outline"} key={t}>
              <Link to="/outreach" search={{ tab: t, q: t === "learn" ? "" : q }} replace>
                {TAB_LABEL[t] ?? t}
                {t !== "learn" ? ` ${counts[t] ?? 0}` : ""}
              </Link>
            </Button>
          ))}
        </nav>

        {active === "learn" ? (
          <AcademyBrowser />
        ) : (
          <>
            <input
              aria-label="Search Outreach"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search by name or topic"
              className="mb-4 w-full rounded-lg border border-input bg-background px-4 py-3 text-sm"
            />
            <div className="mb-6 flex flex-wrap items-center gap-3">
              {active !== "community" && active !== "saved" && (
                <select
                  aria-label="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="rounded-md border border-input bg-background p-2 text-sm"
                >
                  <option value="all">All countries</option>
                  <option>Pakistan</option>
                  <option>Global</option>
                </select>
              )}
              {group && group !== "community" && (
                <select
                  aria-label="Type or category"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="rounded-md border border-input bg-background p-2 text-sm"
                >
                  <option value="all">All {group === "contests" ? "categories" : "types"}</option>
                  {[...new Set(tabEntries.map((x) => x.type))].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              )}
              {group === "community" && (
                <select
                  aria-label="Platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="max-w-full rounded-md border border-input bg-background p-2 text-sm"
                >
                  <option value="all">All platforms</option>
                  {[...new Set(data.community.map((x) => x.platform))].sort().map((pl) => (
                    <option key={pl}>{pl}</option>
                  ))}
                </select>
              )}
              {tabEntries.some((x) => x.deadline) && (
                <select
                  aria-label="Sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-md border border-input bg-background p-2 text-sm"
                >
                  <option value="default">Default</option>
                  <option value="closing">Closing soon</option>
                </select>
              )}
              {closedCount > 0 && active !== "saved" && (
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={showClosed}
                    onChange={(e) => setShowClosed(e.target.checked)}
                  />
                  Show {closedCount} closed
                </label>
              )}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.slice(0, limit).map((x) => (
                <OutreachCard
                  key={x.key}
                  entry={x}
                  saved={saved.includes(x.key)}
                  onToggleSaved={() => toggleSaved(x.key)}
                />
              ))}
            </div>
            {filtered.length === 0 && (
              <p className="py-8 text-muted-foreground">
                {active === "saved"
                  ? "Nothing saved yet. Tap the star on any item to keep it here."
                  : "No results match your filters."}
              </p>
            )}
            {limit < filtered.length && (
              <Button className="mt-6" variant="outline" onClick={() => setLimit((n) => n + 24)}>
                Load more
              </Button>
            )}
          </>
        )}
      </main>
    </div>
  );
}
