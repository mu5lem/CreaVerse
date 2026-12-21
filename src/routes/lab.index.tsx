import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Shuffle, X } from "lucide-react";
import { SCIENCE_TOPICS } from "@/lab/data/topics";
import { getSimulationComponent } from "@/lab/simulations/simRegistry";
import { TopicGlyph } from "@/lab/components/TopicGlyph";
import { getRememberedTopic, isTopicId, rememberTopic, saveObservation } from "@/lab/labStore";
import type { DisciplineFilter, TopicId } from "@/lab/types/science";

export const Route = createFileRoute("/lab/")({
  validateSearch: (s: Record<string, unknown>): { topic?: TopicId } => ({
    // Shape check only: the full topic list is large, so it is checked inside the page,
    // which keeps that list out of the code every visitor downloads first.
    topic:
      typeof s.topic === "string" && /^[A-Za-z0-9._-]{1,80}$/.test(s.topic)
        ? (s.topic as TopicId)
        : undefined,
  }),
  component: VirtualLab,
});

const PAGE_SIZE = 24;
const DISCIPLINES: DisciplineFilter[] = [
  "All",
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "Astronomy",
  "Computer Science",
];
const btn =
  "inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--secondary)] cursor-pointer";

function VirtualLab() {
  const { topic: requestedTopic } = Route.useSearch();
  const topic = isTopicId(requestedTopic) ? requestedTopic : undefined;
  const navigate = useNavigate();
  const [activeTopicId, setActiveTopicId] = useState<TopicId>(() => topic ?? getRememberedTopic());
  const [discipline, setDiscipline] = useState<DisciplineFilter>("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  // A ?topic= link (Study Notes, Discussion Hub) always wins.
  useEffect(() => {
    if (topic) setActiveTopicId(topic);
  }, [topic]);

  useEffect(() => {
    rememberTopic(activeTopicId);
  }, [activeTopicId]);

  const select = (id: TopicId) => {
    setActiveTopicId(id);
    if (topic) navigate({ to: "/lab", search: {}, replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCIENCE_TOPICS.filter(
      (t) =>
        (discipline === "All" || t.discipline === discipline) &&
        (q === "" ||
          t.title.toLowerCase().includes(q) ||
          t.subfield.toLowerCase().includes(q) ||
          t.discipline.toLowerCase().includes(q) ||
          t.level.toLowerCase().includes(q) ||
          t.equation.toLowerCase().includes(q)),
    );
  }, [discipline, query]);

  useEffect(() => setPage(1), [discipline, query]);

  const pool = filtered.length > 0 ? filtered : SCIENCE_TOPICS;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const idx = Math.max(
    0,
    pool.findIndex((t) => t.id === activeTopicId),
  );

  const step = (d: number) => select(pool[(idx + d + pool.length) % pool.length].id);
  const random = () => {
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick.id === activeTopicId && pool.length > 1) pick = pool[(idx + 1) % pool.length];
    select(pick.id);
  };

  const Active = getSimulationComponent(activeTopicId);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight">
            {SCIENCE_TOPICS.length} Simulations
          </h1>
          <span className="text-xs text-[var(--muted-foreground)] font-mono tabular-nums">
            #{idx + 1} / {pool.length}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => step(-1)} className={btn}>
            <ChevronLeft className="w-3.5 h-3.5" /> Prev
          </button>
          <button type="button" onClick={() => step(1)} className={btn}>
            Next <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={random} className={btn}>
            <Shuffle className="w-3.5 h-3.5 text-[var(--ember-text)]" /> Random
          </button>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="min-h-[420px] rounded-2xl border border-[var(--border)] bg-[var(--card)] flex items-center justify-center text-sm text-[var(--muted-foreground)]">
            Loading apparatus bench...
          </div>
        }
      >
        <Active
          key={activeTopicId}
          onSaveObservation={(s, m) => saveObservation(s, m, activeTopicId)}
        />
      </Suspense>

      <section aria-label="Simulation directory" className="pt-3 space-y-3">
        <div
          role="group"
          aria-label="Subjects"
          className="flex items-center gap-1 p-1 bg-[var(--parchment)] border border-[var(--border)] rounded-xl overflow-x-auto w-fit max-w-full"
        >
          {DISCIPLINES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDiscipline(d)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                discipline === d
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Simulations ({filtered.length})</h2>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search simulations, formulas, levels..."
              aria-label="Search simulations"
              className="pl-8 pr-7 py-1.5 text-xs rounded-xl border border-[var(--border)] bg-[var(--card)] focus:outline-none focus:border-[var(--ember)] w-full sm:w-80"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] text-sm text-[var(--muted-foreground)] flex items-center justify-between gap-4">
            <span>No simulations match your filters.</span>
            <button
              type="button"
              onClick={() => {
                setDiscipline("All");
                setQuery("");
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {visible.map((t) => {
                const sel = t.id === activeTopicId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      select(t.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`hover-lift text-left p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer bg-[var(--card)] ${
                      sel
                        ? "border-[var(--ember)] ring-1 ring-[var(--ember)]"
                        : "border-[var(--border)] hover:border-[var(--ember)]/60"
                    }`}
                  >
                    <div className="p-1.5 rounded-xl bg-[var(--parchment)] shrink-0">
                      <TopicGlyph topicId={t.id} discipline={t.discipline} active={sel} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[var(--muted-foreground)] truncate">
                        {t.discipline} · {t.level}
                      </div>
                      <div
                        className={`text-xs font-semibold mt-0.5 leading-snug ${
                          sel ? "text-[var(--ember-text)]" : "text-[var(--foreground)]"
                        }`}
                      >
                        {t.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            {totalPages > 1 && (
              <div className="pt-2 flex items-center justify-between gap-3 text-xs text-[var(--muted-foreground)]">
                <span className="font-mono tabular-nums">
                  {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}{" "}
                  of {filtered.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage(safePage - 1)}
                    className={`${btn} disabled:opacity-40 disabled:cursor-not-allowed`}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <span className="font-mono tabular-nums px-1">
                    Page {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(safePage + 1)}
                    className={`${btn} disabled:opacity-40 disabled:cursor-not-allowed`}
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
