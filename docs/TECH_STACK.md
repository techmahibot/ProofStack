# ProofStack technology choices

## Proposed stack

ProofStack will start with a TypeScript web app, managed authentication and PostgreSQL, a GitHub integration, and a background worker for repository analysis. These are proposed choices. Confirm them with the checks below before committing to providers or deployment plans.

| Layer | Requirement | Options | Proposed choice | Trade-off |
| --- | --- | --- | --- | --- |
| Web app and API | F01–F03, F06, F08–F12, N01, N08, N14, N15 | Next.js with TypeScript, or a React frontend and separate API | One Next.js and TypeScript app for the dashboard and API. Use semantic HTML and CSS for the interface. | One app keeps deployment and development simpler. The team must keep browser code separate from server-side data access and credentials. |
| Authentication | F01, F12, N03 | Supabase Auth, or a separate managed identity provider | Supabase Auth for ProofStack sign-in. Start with email and password, with GitHub connected separately. | The provider handles identity and sessions. ProofStack still needs to enforce record ownership and account deletion in its own application. |
| Database | F03–F12, N03, N09, N13 | Managed PostgreSQL, SQLite, or a document database | PostgreSQL through Supabase for profiles, connections, repositories, analysis results, skills, recommendations, achievements, and job state. Use database constraints and transactions for sync updates. | A relational model suits the ownership and evidence links. Migrations, access policies, and restore procedures need testing. |
| GitHub integration | F02–F04, F11, N04 | GitHub App or GitHub OAuth App | Prototype a GitHub App with the narrowest read-only permissions that support account connection and analysis of eligible repositories. Start with public repositories directly owned by the connected student. | Authorization and installation steps may affect onboarding. Confirm repository coverage and disconnection behaviour before selecting the integration. |
| Manual repository sync | F03, F11, N09 | Request-driven sync or a background job | Start with request-driven sync. Fetch all pages before committing the update in one transaction. Use the GitHub repository ID to prevent duplicates. | This is simpler for the initial repository list. Move sync to the job queue if measured response times or host limits make the request flow unreliable. |
| Background jobs | F04–F05, F07, F12, N02 | PostgreSQL-backed queue or managed queue service | Prototype a PostgreSQL-backed queue with a separate TypeScript worker. Use it for analysis and recommendations, and for processing scheduled account deletions. | Reuses the database and language stack. The team must verify worker concurrency, retries, and safe handling of repeated jobs. |
| Repository analysis and AI | F04–F05, F07, F10, N02, N05, N06, N12 | Rule-based analysis, model-only analysis, or a combination | Use rules to collect observations from selected files, then use a model to summarise findings, identify skills, and suggest improvements. Require structured output and evidence references that the server can verify against the selected files. Choose the model after benchmarking. | Evidence collection makes claims easier to review. File selection, output validation, and evaluation add implementation effort. |
| Testing | N01–N09, N11, N13–N15 | Vitest or Jest for unit and integration tests, Playwright or WebdriverIO for browser flows, k6 or Artillery for load tests | Start with Vitest, Playwright, and k6. Use automated accessibility checks alongside manual review. Include checks in the current stable browsers named in N15. | Automated checks cover repeatable cases. Skill accuracy, usability, accessibility, actual browser compatibility, and backup restoration also need manual verification. |
| Deployment and monitoring | N01, N02, N10, N12, N13 | Managed Next.js hosting with a separate worker service, or container hosting for both | Use a managed web host and a worker runtime that can run jobs independently. Choose providers after checking runtime limits, backup options, and pilot cost. Track uptime, job duration, failures, and analysis usage. | Separate web and worker processes let dashboard requests and analysis run independently. They add deployment and monitoring work. |

## Implementation constraints

- **Ownership and credentials.** Resolve the student from the server session and enforce ownership for reads and writes. Keep GitHub credentials server-side and out of client responses, logs, and AI inputs. Confirm how credentials are removed and access is revoked on disconnect.
- **Repository inputs.** Analyse only authorised repositories and eligible text files. Apply file count and size limits before model calls. Treat repository contents as untrusted input. Exclude likely secrets and personal data from AI inputs using a documented selection and filtering policy.
- **Evidence and student corrections.** Save the source repository, revision, and relevant file reference for each identified skill. Keep model-generated claims, unverified candidates, and self-reported corrections distinguishable. Preserve student corrections when analysis runs again.
- **Retry and deletion behaviour.** Preserve previous results when sync or recommendation generation fails. Make repeated job attempts safe. Ensure stale jobs cannot publish results or restore data after the relevant account has been disconnected or deleted.
- **Retention and recovery.** Confirm the deletion and backup retention policy before the pilot. Verify that the database and worker setup can meet the restore target and that restoring a backup does not undo previously requested account deletions.

## Evidence to collect before adopting the stack

| Check | What to measure or demonstrate |
| --- | --- |
| Sign-in and account isolation | Register and sign in two students. Verify that signed-out visitors and other students cannot access or modify protected records. Confirm how sessions are revoked on deletion. |
| GitHub connection and sync | Test denied authorization, pagination, repeat sync, a failed fetch, and disconnection. Verify the read-only permissions and eligible repository coverage with a test account. |
| Dashboard performance | Confirm the N01 target with 20 concurrent users and up to 50 projects per user. |
| Analysis worker | Run 5 concurrent analyses with up to 100 eligible text files per repository. Check that at least 95% finish within 60 seconds and that retries do not publish duplicate results. |
| AI provider and model | Compare candidates on the same repositories. Manually review 100 sampled skill claims for evidence support, validate evidence references on every identified skill, and measure average variable cost across 100 eligible analyses against the INR 5 target. |
| Hosting and recovery | Verify the GitHub callback in a deployed environment, confirm uptime monitoring is active, and run a database restore exercise against the 4-hour recovery and 24-hour data-loss targets. |

Record prototype evidence against [D03–D07](DECISIONS.md#d03--application-and-data-stack). Use [D09](DECISIONS.md#d09--github-disconnection-account-deletion-and-retention) and [D11](DECISIONS.md#d11--hosting-and-pilot-monitoring) for retention, recovery, and hosting decisions. Use the [roadmap](ROADMAP.md) to schedule the checks and [requirements](REQUIREMENTS.md) for acceptance criteria.
