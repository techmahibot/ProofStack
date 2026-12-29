# Decision log

Each entry records a choice and when to revisit it. Add a new entry for a change and mark the previous decision superseded.

## D01 — Private dashboard for v1

- **Date and owner** — 2026-12-28 UTC, ProofStack project owner.
- **Status** — Proposed.
- **Context** — The starting requirements cover sign-in, connection, and sync. The student problem is still a hypothesis.
- **Alternatives** — Private dashboard, public portfolio link, or export.
- **Choice and reason** — Deliver a private dashboard first so the first demo can cover the full account and sync journey.
- **Consequences** — Students can review their own list. Sharing and export remain later milestones.
- **Revisit when** — Student interviews show that sharing is part of the first usable journey.

## D02 — Sign-in and repository scope

- **Date and owner** — 2026-12-28 UTC, ProofStack project owner.
- **Status** — Proposed.
- **Context** — F01 and F02 treat ProofStack sign-in and GitHub connection as separate steps. Access needs a clear first-release boundary.
- **Alternatives** — Separate sign-in or GitHub sign-in. Public owned repositories or a wider set including private, organization, and contributor-only repositories.
- **Choice and reason** — Start with separate email-and-password sign-in and public repositories directly owned by the linked account, including owned forks. This defines an immediate eligibility rule and keeps the two account operations distinct.
- **Consequences** — Students complete two steps. Some projects students worked on may fall outside the import scope.
- **Revisit when** — Pilot users flag sign-in friction or identify important projects that the current rule excludes.

## D03 — Application and data stack

- **Date and owner** — 2026-12-28 UTC, ProofStack project owner.
- **Status** — Proposed.
- **Context** — The first release needs a dashboard, server routes, sessions, ownership checks, and atomic sync updates.
- **Alternatives** — Next.js and TypeScript in one app or a separately hosted frontend and API. Supabase Auth and PostgreSQL or a standalone identity provider and datastore.
- **Choice and reason** — Prototype one Next.js and TypeScript app with Supabase Auth and PostgreSQL. That gives the project one app boundary and a relational schema suited to per-account uniqueness.
- **Consequences** — The team must learn the framework's server and browser boundaries, manage migrations, and verify session and database authorization.
- **Revisit when** — The prototype exposes an auth, deployment, team experience, or course constraint.

## D04 — GitHub authorization

- **Date and owner** — 2026-12-28 UTC, ProofStack project owner.
- **Status** — Proposed.
- **Context** — F02 requires the student to authorize a connection. F03 needs reliable access to a complete set of eligible repositories.
- **Alternatives** — GitHub App or GitHub OAuth App.
- **Choice and reason** — Prototype a GitHub App first and adopt the integration only if it supports the desired account flow and repository coverage with narrowly scoped permissions.
- **Consequences** — Installation and authorization steps, credential handling, and repository visibility require validation. The student experience may affect the final choice.
- **Revisit when** — The test account cannot enumerate the required repositories or the required installation flow conflicts with v1.

## D05 — Manual, all-or-nothing sync

- **Date and owner** — 2026-12-28 UTC, ProofStack project owner.
- **Status** — Proposed.
- **Context** — F03 requires repeatable updates and preservation of the previous list after failure.
- **Alternatives** — Request-driven sync or a queued worker. Apply a complete snapshot or progressively update after each page.
- **Choice and reason** — Run one manual sync at a time per account and apply the fetched snapshot in one transaction. This keeps the v1 workflow small and avoids showing a partially updated list.
- **Consequences** — A failed page preserves the old list. Request duration depends on GitHub and repository count.
- **Revisit when** — Measured latency, rate limits, or deployment time limits make the manual flow unreliable.
