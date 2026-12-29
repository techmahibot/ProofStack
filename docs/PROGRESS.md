# Progress log

Add the newest entry first and record evidence for completed work.

## 2026-12-29 UTC — Build the first milestone

- **Completed** — Implemented sign-in, GitHub account linking, manual public repository sync, and a private project dashboard. Organised the application into models, views, and controllers.
- **Evidence** — The production build and type check pass. Four automated tests cover repository filtering, pagination failure, duplicate handling, database ownership, and atomic sync writes. Production HTTP checks cover the landing page, signed-out dashboard redirect, and GitHub route guards.
- **Still untested** — Registration and email confirmation with a live Supabase project, the GitHub App authorization round trip, and a two-account walkthrough against the configured providers.
- **Next action** — Run the [local setup](../README.md#run-locally) with test accounts and record the live walkthrough before inviting pilot users.
- **Related decisions** — D02–D05 and D12.

## 2026-12-29 UTC — Align the pilot planning documents

- **Completed** — Aligned the project overview, assistant guidance, and delivery order with the expanded F01–F12 scope and N01–N15 quality targets. Connected architecture and stack proposals to the decision log.
- **Evidence** — Checked the ten Markdown files for relative links, heading anchors, and requirement and decision references.
- **Still untested** — Implementation, student workflow assumptions, account isolation, GitHub permissions and repository coverage, and pilot quality targets.
- **Open decisions** — First pilot cohort, analysis file selection, manual record fields, data retention, and administrator actions.
- **Next action** — The project owner confirms the pilot cohort and reviews the [foundation prototype](ROADMAP.md#foundation) for authentication, account isolation, and read-only GitHub access.
- **Related decisions** — D01–D11.

## 2026-12-28 UTC — Draft ProofStack planning documents

- **Completed** — Filled the ten Markdown templates with a v1 scope, acceptance criteria, proposed stack, architecture, roadmap, engineering practices, assistant context, and decision records.
- **Evidence** — The [README](../README.md) indexes the documents. Checked the file inventory, relative links and anchors, and requirement and decision references.
- **Still untested** — Student workflow assumptions, sign-in and account isolation, GitHub authorization and repository coverage, sync behavior, and dashboard performance. Implementation is pending.
- **Open decision** — The project owner can confirm the initial student cohort, the release outcome, and the repository scope.
- **Next action** — Project owner reviews [the requirements and open decisions](REQUIREMENTS.md#open-decisions). Use the outcome to confirm or revise D01 and D02 before prototyping D03–D05.
- **Related decisions** — D01, D02, D03, D04, D05.
