# ProofStack architecture and data

## Code layout

- `models/` holds Supabase clients, data access, repository selection, and sync rules. The first-milestone schema lives in `supabase/migrations/`.
- `controllers/` verifies sessions, handles forms and OAuth callbacks, and prepares page data.
- `views/` renders pages, forms, and status states.
- `app/` and `proxy.ts` expose the required Next.js entry points.

## User journey

1. A student registers, signs in, and opens a private dashboard.
2. They connect one GitHub account and manually sync eligible public repositories.
3. They request analysis of an imported project. When the analysis finishes, they review technologies, documentation findings, and evidence behind inferred skills.
4. They can request recommendations, correct or reject inferred skills, and add projects or achievements from outside GitHub.
5. They can disconnect GitHub or confirm deletion of their ProofStack account.

See the [requirements](REQUIREMENTS.md) for acceptance criteria and the [roadmap](ROADMAP.md) for the build order.

## System components

| Component | Responsibility |
| --- | --- |
| Next.js web app and API | Renders the dashboard, verifies sessions and record ownership, handles GitHub authorization, and accepts student actions. |
| Supabase Auth | Manages ProofStack registration and sign-in. The app uses the authenticated user ID to resolve the student profile. |
| PostgreSQL | Stores profiles, repository metadata, analysis results, skills, recommendations, achievements, and job state. |
| GitHub integration | Provides read-only access to eligible repositories. The initial scope is public repositories owned by the connected account, including owned forks. |
| PostgreSQL-backed queue and TypeScript worker | Runs repository analysis and recommendation jobs, and processes scheduled account deletions. |
| AI service | Uses selected repository evidence to produce structured analysis findings, candidate skills, and recommendations. The app validates the results before saving them. |

The components are proposed in [technology choices](TECH_STACK.md). Validate the authorization flow in [D04](DECISIONS.md#d04--github-authorization) and the job runner in [D06](DECISIONS.md#d06--background-processing) before adopting them.

## Request paths

### Sign-in and dashboard (F01, F06)

The server checks the ProofStack session before loading the dashboard. It queries saved projects, skills, and achievements scoped to the current student. The dashboard loads from PostgreSQL and can display saved data while a sync or analysis is running. Each section has its own empty state so missing achievements, for example, do not hide imported projects.

### GitHub connection and sync (F02, F03)

1. The student starts authorization while signed in. The controller binds OAuth state and PKCE to the initiating student, validates the callback, and uses the user access token only to verify the GitHub identity. It stores the numeric account ID and login. No GitHub access or refresh token is retained.
2. The manual sync form invokes a server action. Its controller verifies the session, and the model claims one active sync attempt for that connection. It resolves the current GitHub login by account ID, fetches all public repository pages, and filters them to the connected owner.
3. Once the fetch succeeds, a database transaction verifies that the connection and sync attempt are still active. It updates repositories by GitHub repository ID and records the last successful sync time.
4. If a page fetch or database write fails, the previous repository list remains available. The dashboard shows whether the student can retry or needs to reconnect GitHub.

The first-milestone schema stores GitHub connections and repository records keyed to the Supabase Auth user. Student reads use row-level security. Transactions that write sync data use server-only database functions. The project and job entities below describe the broader pilot design.

### Project analysis, skills, and recommendations (F04, F05, F07, F10)

1. **Request.** The API verifies that the student owns the imported project and that GitHub access is still active. It queues an analysis job and returns a job ID so the dashboard can show progress.
2. **Collect evidence.** The worker selects eligible text files within the configured limits, records the repository revision, and applies the input filtering policy before sending data to the AI service.
3. **Validate results.** The worker checks the response structure and verifies that cited paths and locations refer to evidence from the analysed revision. Candidates with insufficient evidence are marked unverified. Empty or inaccessible repositories receive an insufficient-data result.
4. **Save results.** The worker saves findings and evidence together and marks the job complete. Failed or repeated jobs preserve previously completed results. The dashboard reads job status and published results through an authenticated endpoint.
5. **Recommend and correct.** A recommendation job uses a completed analysis and saves suggestions with references to relevant findings. A student can correct or reject an inferred skill. Those actions are stored separately so reanalysis preserves the student's correction or rejection. A student-supplied replacement is labelled **Self-reported**.

### Manual projects and achievements (F08, F09)

The API validates submitted fields and verifies ownership before creating, editing, or removing a record. Manual entries are labelled **Self-reported**. An invalid submission or unauthorised request leaves the stored data unchanged.

### Disconnection and account deletion (F11, F12)

- **Disconnect GitHub.** After confirmed owner action, disable the connection and remove stored credentials. Block new syncs and any analysis that requires GitHub access. Workers and sync requests check the connection again before publishing results. Previously imported data follows the retention policy.
- **Delete account.** After confirmed owner action, put the account into a deletion-pending state, revoke access, and schedule cleanup. Block new requests and writes from existing jobs as soon as deletion is pending. The worker removes associated data according to the retention policy and can safely resume if cleanup is interrupted. Define how backup restoration will honour prior deletions before the pilot.

## Data model

| Entity | Primary key | Relationships and constraints |
| --- | --- | --- |
| Student profile | Auth user ID | One profile per ProofStack account. Records the account lifecycle state. |
| GitHub connection | Connection ID | Belongs to one student. At most one active connection per student. Stores provider account identity. Future analysis access may need separate authorization. |
| Project | Project ID | Belongs to one student. Stores its source as GitHub or self-reported. Imported projects reference a connection and are unique by connection and GitHub repository ID. |
| Achievement | Achievement ID | Belongs to one student. Manually added achievements are self-reported. |
| Analysis run | Analysis ID | Belongs to an imported project. Records the repository revision, status, and completion time. |
| Evidence item | Evidence ID | Belongs to an analysis run. Records the source file path and location, with an excerpt only when needed and permitted. |
| Skill claim | Claim ID | Belongs to an analysis run. Identified claims reference evidence. Unverified candidates record the evidence gap. |
| Student skill correction | Correction ID | Belongs to the student and references the inferred skill it corrects or rejects. Stores the student action separately from analysis output. |
| Recommendation | Recommendation ID | References the analysis run and the findings behind the suggestion. |
| Background job | Job ID | References the student and, where applicable, the project or analysis. Records the job type, status, attempts, and an idempotency key. |
| Sync state | Connection ID | One row per connection. Records the active attempt and last successful sync. |

Apply ownership checks across related records. For example, a request for a skill claim must resolve to an analysis and project owned by the active student. A repository rename updates the imported project by GitHub repository ID, so its saved analysis history stays linked.

## Access, reliability, and monitoring

- Check sessions and ownership on every protected API route. Scope database reads and writes to the authenticated student. Give administrators only the access needed for approved account management and system health actions. Raw GitHub credentials remain server-side.
- Treat repository files and AI output as untrusted input. Limit input size, filter sensitive files, validate output and evidence references, and keep credentials and personal data out of logs.
- Use database constraints and transactions to prevent duplicate projects and partial sync updates. Use job claims and idempotency keys so retries cannot publish duplicate results. Check account and connection state again before committing results.
- Measure dashboard response time separately from job duration. Record when analysis jobs are queued, started, and completed. Track file counts, API usage, and variable cost without logging repository contents. Monitor uptime during the pilot and test backup restoration against the recovery targets.

## Open architecture decisions

1. Confirm whether a GitHub App supports the intended authorization, repository coverage, and disconnection flow.
2. Define the analysis file selection rules, sensitive-file exclusions, and how much evidence to retain.
3. Confirm deletion timelines for projects, analyses, recommendations, and backups after disconnection or account deletion.
4. Confirm which administrator actions are needed for the pilot and how those actions are audited.
5. Choose the worker host and AI model after measuring analysis speed, evidence quality, and cost.

Track these choices in the [decision log](DECISIONS.md), including D07 for analysis, D09 for retention, D10 for administrator access, and D11 for hosting.
