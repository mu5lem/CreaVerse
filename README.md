# CreaVerse — Education for Everyone

> **Learn, Visualize, and Build Things.**
> A Pakistan-first, open-source learning universe for students, mentors, and creators — organised into CreaSchool, CreaLab, the Discussion Hub and an Extras box (CreaMind, Academy, Outreach).

---

## The story behind CreaVerse

CreaVerse was not built inside a Silicon Valley co-working space. It was built by a student from **Dera Ghazi Khan**, a small city in southern Punjab, Pakistan — a place where quality education is more of a rumor than a reality for most children.

For years I watched brilliant classmates lose the game not because they lacked intelligence, but because the system rewards **rote learning over understanding**. You memorize a paragraph, you write it back, you pass. You never see the atom. You never build the circuit. You never ask _why_.

I got lucky. On merit, I earned a seat at a **Daanish school** — a government-backed institution that gives high-quality residential education to talented students from underprivileged backgrounds. Sitting in a real lab for the first time, with real teachers and real books, I realized how enormous the gap was between what education _could_ be and what it usually _is_ for millions of Pakistani children — especially in villages, out-of-school populations, and low-income urban families.

CreaVerse is my answer to that gap.

It is a **full-stack, open, free-to-use learning platform** designed for the students who don't have access to expensive tutors, elite schools, or foreign apps that never spoke their language. It brings together:

- **CreaSchool** — an AI mentor that explains things patiently (English or Urdu) and a real classroom system with live chat, self-grading quizzes and assignments.
- **CreaLab** — a virtual science and computing lab with about 1,000 interactive simulations (Physics, Chemistry, Biology, Mathematics, Astronomy, Computer Science; school to university), plus a Discussion Hub where signed-in students ask questions and debate with evidence, attach photos, PDFs or a simulation, and mentors mark answers as verified, with community endorsements and reputation badges.
- **Extras** — **Academy**, a free Academy of curated learning pathways with progress tracking, plus Outreach: one directory of scholarships and universities, contests and learning communities that most students never hear about.
- **CreaMind** — a private daily journal with a real streak, and a memory game, because learning is a habit, not an event.

It is built to run on a low-end Android phone with a bad signal, and it is built to stay free.

**— The Founder, from Dera Ghazi Khan to the rest of Pakistan.**

---

## The three groups

| Group                    | What's inside                                                                                                                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🎒 **CreaSchool** (main) | **AI Mentor** (persistent, bilingual, with deep links from the Academy), **Classroom** (live classes, chat, quizzes, assignments, grades, analytics, weak-area suggestions)                                                                                                  |
| 🔬 **CreaLab**           | **Virtual Lab** (`/lab`: search, subject filters, Study Notes, "Ask AI Mentor") and **Discussion Hub** (`/lab/discussion`: guests read, signed-in users post, reply and vote; mentors verify, authors and admins delete; bad-word filter on), joined by a two-section switch |
| 🧭 **CreaReach**         | **Academy** (`/academy`: search, level filters, per-pathway progress, "continue where you left off") and **Outreach** (`/outreach`: Opportunities + Contests + Community with shared search, filters and "Load more"), joined by a two-section switch                        |
| 🌱 **CreaMind**          | **Journal + Memory Game** on one page (`/mind-garden`); the journal streak is maintained by the database                                                                                                                                                                     |

FAQ, Contact, Privacy and Terms are small links at the bottom of every page.

AI Mentor, CreaLab and the Extras (CreaMind, Academy, Outreach) are open without signing in. Guest Academy progress and journal entries stay on the current device; an account is needed for Classroom and account-synced features. Accounts use email + password with a one-time email code (OTP), or Google sign-in; usernames are chosen at sign-up, with mentor onboarding by an admin-approved request (each mentor gets a unique workspace code; public or private). Built for Pakistan first, the world next .

---

## Tech stack

- **Frontend:** React 19, TanStack Start v1 (file-based routing + server functions), TanStack Query, Tailwind CSS v4.
- **Backend:** Your own Supabase project — Postgres with strict RLS, Auth, Storage and Edge Functions (`supabase/`). No third-party app-builder backend.
- **AI:** Online mode = Google Gemini through the `ai-mentor` Supabase Edge Function; Offline mode = Qwen3 running in the browser (Transformers.js).
- **Deployment:** Any Nitro target — Vercel, Cloudflare, Netlify or Node (`NITRO_PRESET`). Set `VITE_SITE_URL` to your public domain for correct canonical/OG/sitemap URLs.
- **Design system:** Editorial ivory + deep-ink navy + amber accent. Semantic tokens only; dark-mode ready.

---

## Repository layout

```
src/
├── routes/               # File-based routes (TanStack Start)
│   ├── __root.tsx        # App shell, head metadata, service worker guard
│   ├── index.tsx         # Landing page
│   ├── auth.tsx          # Username + password sign in / sign up
│   ├── student.*.tsx     # Student dashboard & classes
│   ├── mentor-studio.*.tsx # Mentor Studio & class management; classroom.tsx = find/join a mentor
│   ├── admin.dashboard   # Admin console
│   ├── mentor.tsx        # AI mentor chat
│   ├── academy.tsx       # Academy (data lazy-loaded from lib/academy-data)
│   ├── outreach.tsx      # Opportunities | Contests | Community
│   ├── mind-garden.tsx   # Journal | Memory Game
│   └── ...
├── components/           # Presentational + shared UI
├── hooks/                # useAuth, useDraft, useConfirm, use-mobile
├── lib/                  # brand config, static content, server functions
└── integrations/supabase # Auto-generated client & types
```

Old URLs (`/opportunities`, `/contests`, `/community`, `/journal`, `/minigame`) redirect to the new pages.

Never edit `src/routeTree.gen.ts` or any file under `src/integrations/supabase/` — those are managed by the build.

---

## Local development

```bash
git clone <your-fork-url> creaverse && cd creaverse
bun install
cp .env.example .env   # fill in your Supabase values
bun run dev            # http://localhost:8080
```

## Configuring Supabase

1. Create a Supabase project and copy its URL and publishable (anon) key into `.env`.
2. Apply the SQL in `supabase/migrations/` in order (e.g. `supabase db push` with the Supabase CLI).
3. In **Authentication → Providers → Email**, keep email sign-in enabled and **turn ON "Confirm email"** and put `{{ .Token }}` in the Confirm-signup and Reset-password email templates so users receive a one-time code. Configure a custom SMTP provider (Supabase's built-in mailer is heavily rate limited). Enable Google under Providers and add your site URL + `/auth` to the redirect URLs.
4. Create a private storage bucket named `classroom-files`.
5. Make yourself admin: `insert into admin_users(user_id) values ('<your-user-id>'); update profiles set role='admin' where id='<your-user-id>';`
6. Optional: add `GEMINI_API_KEY` (Google AI Studio) under Supabase Dashboard → Edge Functions → Secrets (function `ai-mentor`, deployed from `supabase/functions/ai-mentor`) to turn on the **Online** AI Mentor (guests included, with per-person daily limits). Without it the Mentor runs on-device only. Never expose the key with a `VITE_` prefix.

## Deploying

- **Vercel:** import the repo, add the `VITE_SUPABASE_*` and `SUPABASE_*` variables from `.env.example`, and deploy (the Nitro Vercel preset is selected automatically in `vite.config.ts`).
- **Cloudflare / Netlify / Node:** `NITRO_PRESET=cloudflare-module npm run build` (or `netlify`, `node-server`) and deploy the output.

---

See [CONTRIBUTING.md](CONTRIBUTING.md) to get involved.

## Security & privacy

- Every user-facing table has **Row Level Security enabled** and policies scoped to `auth.uid()`.
- Admin roles live in a separate `admin_users` table (never on `profiles`) to prevent privilege escalation.
- `profiles_guard_privileged_columns` trigger blocks any client-side attempt to change `role`, `is_suspended` or `current_streak`.
- Passwords are handled by Supabase Auth and are never stored or logged by the app.
- Journal entries are strictly per-user; no admin read access.

---

## License

MIT — free for any student, teacher, school, or nonprofit to use, fork, and improve.

---

_"The beautiful thing about learning is that no one can take it away from you." — B.B. King_
