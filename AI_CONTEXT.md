# Project context

- **Users and problem** — Students need a place to organise their technical work and see what their projects demonstrate. The first student cohort and its current workflow still need validation.
- **Pilot scope** — A private dashboard for synced GitHub projects, project analysis, evidence-backed skills, recommendations, and self-reported projects and achievements. Students can correct inferred skills, disconnect GitHub, and delete their account. See [requirements](docs/REQUIREMENTS.md).
- **First milestone** — Register and sign in, connect one GitHub account, and manually sync eligible public repositories to the project list. See the [roadmap](docs/ROADMAP.md).
- **Proposed technologies** — Next.js and TypeScript, Supabase Auth, PostgreSQL, read-only GitHub access, and a TypeScript worker backed by a PostgreSQL queue. The AI provider, model, and hosting are open. See [technology choices](docs/TECH_STACK.md) and the [decision log](docs/DECISIONS.md).
- **Current task** — Confirm the first pilot cohort and validate the sign-in, account isolation, and read-only GitHub flow before adopting the stack.
- **Deferred** — Public portfolio links, exports, automatic repository sync, and private, organisation, or contributor-only repository imports. Analysis and account cleanup jobs are part of the pilot.
- **Open decisions** — Analysis file selection, manual record fields, data retention, administrator actions, and final provider choices.

Read [progress](docs/PROGRESS.md) for the latest verified work. Update this brief when the scope, priorities, or decision status changes.
