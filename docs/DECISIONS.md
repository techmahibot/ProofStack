# ProofStack decision log

Record significant product and engineering choices here. Mark each decision **Proposed**, **Accepted**, or **Superseded**. When a choice changes, add a new entry and link it from the older one. Record the approval date and evidence when a decision is accepted.

D01–D05 were drafted on 2026-12-28 UTC. The ProofStack project owner is responsible for reviewing and accepting the proposals below.

## D01 — Private dashboard for v1

- **Status** — Proposed.
- **Context** — F06 brings projects, skills, and achievements together. The first milestone delivers the repository list, and later milestones add analysis, recommendations, and manual records.
- **Alternatives** — Private dashboard, shareable portfolio, or export.
- **Choice and reason** — Use a private dashboard throughout the pilot. This lets students review inferred skills and correct their records before any sharing feature is introduced.
- **Consequences** — Public portfolios and exports remain later-version candidates. The pilot still includes the expanded feature set in F01–F12.
- **Revisit when** — Student interviews or pilot feedback show that sharing is essential to the core workflow.

## D02 — Sign-in and repository scope

- **Status** — Proposed.
- **Context** — F01 and F02 cover account sign-in and GitHub connection. N04 requires explicit permission before importing any private repository.
- **Alternatives** — Separate ProofStack sign-in or GitHub sign-in. Public owned repositories or a wider import scope.
- **Choice and reason** — Start with email-and-password sign-in and one separately connected GitHub account. Import public repositories directly owned by that account, including owned public forks. This gives the pilot a clear eligibility rule and lets students disconnect GitHub while retaining access to ProofStack.
- **Consequences** — Onboarding has two account steps. Private, organisation, and contributor-only repositories fall outside the initial import scope.
- **Revisit when** — Onboarding tests reveal significant friction or students identify important work the eligibility rule excludes.

## D03 — Application and data stack

- **Status** — Proposed.
- **Context** — ProofStack needs sessions, private dashboards, structured project evidence, and reliable writes across related records.
- **Alternatives** — One Next.js app or separately deployed frontend and API. Managed PostgreSQL or a separate datastore and identity provider.
- **Choice and reason** — Prototype Next.js with TypeScript, Supabase Auth, and PostgreSQL through Supabase. Use the web app for dashboard and API requests, with a separate worker for background jobs. PostgreSQL can express ownership relationships and enforce uniqueness for imported repositories.
- **Consequences** — The team must manage migrations and test account isolation, dashboard load, and database restoration.
- **Revisit when** — The prototype reveals an access, performance, deployment, or recovery constraint.

## D04 — GitHub authorization

- **Status** — Proposed.
- **Context** — F02–F04 require authorised read access to repository metadata and selected files. F11 requires disconnection and removal of stored credentials.
- **Alternatives** — GitHub App or GitHub OAuth App.
- **Choice and reason** — Prototype a GitHub App first. Adopt it only if it supports the intended connection flow and repository coverage with narrowly scoped, read-only permissions.
- **Consequences** — The prototype must confirm the authorization and installation steps, pagination, selected file access, and disconnection behaviour. Credentials stay server-side.
- **Revisit when** — The integration cannot read the required public repositories or its setup prevents users from meeting the onboarding target.

## D05 — Manual, all-or-nothing sync

- **Status** — Proposed.
- **Context** — F03 and N09 require repeatable sync without duplicates and preservation of the previous list after failure.
- **Alternatives** — Request-driven sync or queued sync. Apply a complete snapshot or save each page as it arrives.
- **Choice and reason** — Start with request-driven sync and one active attempt per connection. Fetch all pages, then apply the result in one transaction using the connection ID and GitHub repository ID to identify each record.
- **Consequences** — A failed page leaves the previous list intact, and a rename updates the existing project. Sync duration depends on repository count and GitHub response times.
- **Revisit when** — Rate limits, repository counts, or hosting time limits make request-driven sync unreliable.

## D06 — Background processing

- **Status** — Proposed.
- **Context** — Analysis, recommendations, and account cleanup need independent execution, progress tracking, and safe retries.
- **Alternatives** — Run tasks in web requests, use a PostgreSQL-backed queue, or use a managed queue service.
- **Choice and reason** — Prototype a PostgreSQL-backed queue with a separate TypeScript worker. Use it for analysis, recommendations, and scheduled account cleanup so these tasks can run independently of dashboard requests.
- **Consequences** — Jobs need stable identities, retry rules, and account or connection checks before publishing results. The worker needs its own runtime and monitoring.
- **Revisit when** — The prototype misses N02 under five concurrent analyses or queue activity affects dashboard performance under N01.

## D07 — Evidence-based analysis and AI model selection

- **Status** — Proposed. The AI provider and model are open.
- **Context** — F04, F05, and F07 require project findings, supported skill claims, and actionable recommendations. N02, N05, N06, and N12 set targets for speed, accuracy, evidence, and cost.
- **Alternatives** — Rule-based analysis, model-only analysis, or rules combined with a model.
- **Choice and reason** — Use rules to select eligible text files and collect project evidence. Ask the model for structured findings, skill candidates, and recommendations. Validate cited files and locations against the analysed revision before publishing the results.
- **Consequences** — The team must define file selection, limits, and sensitive-file exclusions before sending repository content to a provider. Candidates with insufficient evidence are labelled **Unverified**. Automated validation checks references, and manual review checks whether the evidence supports the claims.
- **Revisit when** — Benchmark results miss the analysis time, evidence quality, or cost targets. Compare candidates on the same repositories and record the results before selecting a provider and model.

## D08 — Separate inferred skills and student corrections

- **Status** — Proposed.
- **Context** — F05 and F10 require students to see how a skill was inferred and to correct or reject it.
- **Alternatives** — Overwrite the original claim, or store student corrections separately.
- **Choice and reason** — Store corrections and rejections separately from generated claims. Label student-supplied replacements **Self-reported**. This preserves both the original evidence and the student's choice when analysis runs again.
- **Consequences** — The dashboard must apply corrections and rejections consistently across analysis runs. Integration tests should verify that reanalysis does not restore a rejected skill.
- **Revisit when** — Reanalysis produces equivalent claims that the app cannot reliably match to earlier corrections.

## D09 — GitHub disconnection, account deletion, and retention

- **Status** — Proposed. Retention periods are open.
- **Context** — F11 and F12 give students control over repository access and personal information. N13 requires tested recovery from database failure.
- **Alternatives** — Delete all related data immediately, or revoke access immediately and apply a documented retention policy.
- **Choice and reason** — On GitHub disconnection, disable the connection, remove stored credentials, and stop future sync. On confirmed account deletion, revoke access and schedule cleanup. Running jobs check the current account and connection state before writing results.
- **Consequences** — Before the pilot, define retention for imported projects, evidence, recommendations, job records, and backups. Verify that restoring a backup honours prior deletion requests.
- **Revisit when** — The retention policy is agreed or the backup restoration exercise exposes a gap.

## D10 — Administrator access

- **Status** — Proposed. The exact pilot actions are open.
- **Context** — Administrators need account management and system health access. N03 requires protected endpoints to reject unauthorised requests.
- **Alternatives** — Broad administrator access or permissions limited to specific actions.
- **Choice and reason** — Grant only approved account management and system health permissions. Keep raw GitHub credentials outside administrator-facing tools and responses.
- **Consequences** — Define the actions administrators need, the data each action can use, and what gets recorded for audit. Verify permissions with an administrator account, two student accounts, and a signed-out session.
- **Revisit when** — The first pilot support scenarios are defined.

## D11 — Hosting and pilot monitoring

- **Status** — Proposed. Hosting providers are open.
- **Context** — The app needs a stable GitHub callback, an independent worker runtime, uptime monitoring, and tested database recovery.
- **Alternatives** — Managed web and worker hosting, or container hosting for both processes.
- **Choice and reason** — Start by evaluating managed Next.js hosting with a separate worker runtime. Choose providers after checking request limits, worker duration, backup and restore options, and pilot cost.
- **Consequences** — The pilot needs uptime monitoring before launch and a completed backup restoration exercise. Record the first full month's uptime against N10.
- **Revisit when** — Deployment tests show that a provider cannot meet the analysis, availability, or recovery targets.

## D12 — MVC layout for the web app

- **Status** — Accepted on 2026-12-29 UTC by the project owner.
- **Context** — The web app needs clear boundaries between student-facing pages, request handling, and data access.
- **Alternatives** — Keep features together under Next.js route folders or organise the application using MVC.
- **Choice and reason** — Keep data and domain logic in `models/`, request orchestration in `controllers/`, and the interface in `views/`. Thin Next.js entry points delegate to those folders.
- **Consequences** — The framework routing files stay in their required locations. Features may span multiple MVC folders.
- **Revisit when** — A future worker shares enough domain code to require its own package.

See [requirements](REQUIREMENTS.md) for acceptance criteria, [roadmap](ROADMAP.md) for milestones and pilot checks, [technology choices](TECH_STACK.md) for prototype comparisons, and [architecture](ARCHITECTURE.md) for how these choices fit together.
