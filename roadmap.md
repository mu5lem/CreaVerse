# CreaVerse consolidation

- [ ] 1. Three-group dashboard navigation, shared footer, matching header/back labels.
- [ ] 2. Academy progress/search/pathways and classroom/mentor connections.
- [ ] 3. Outreach merged directory, lazy data, shared search/filters/pagination, old URL redirects.
- [ ] 4. Mind Garden merged tabs, preserved journal/game, server-maintained streak.
- [ ] 5. Homepage/About/FAQ/docs/metadata describe the groups; central site URL.
- [ ] 6. Safe cleanup, lint/install verification, desktop/mobile authenticated browser checks.

Preserve username/password auth, existing backend, patched packages, deployment configuration, service worker and manifest.

## Current access request
- [x] Allow guest access to non-classroom features; retain classroom sign-in and optional signup/sign-in.
- [x] Keep guest journal and Academy progress local while preserving signed-in data and classroom privacy.
- [x] Preserve smooth scrolling and lightweight motion preferences.
- [x] Verify guest AI/quiz, Academy progress, journal, memory game, Outreach, classroom sign-in, and mobile layouts; preview build passed.

## Current request
- [x] Add barely noticeable, lightweight UI motion; verify the homepage has no back control.
- [x] Clear the existing database records/accounts as authorized without export, then create the requested first admin account without changing backend projects.
- [x] Remove the onboarding survey prompt, admin response view, and related copy/cleanup calls; keep the unused empty response storage marked as retired because destructive table removal is blocked.
- [x] Remove the first-run theme chooser; keep theme controls in Settings and apply saved/device appearance centrally.