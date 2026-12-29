# ProofStack engineering practices

## Code organisation

- Keep dashboard pages and components in the Next.js app. Keep GitHub access, AI provider calls, and database operations that use privileged credentials in server-only modules. For example, GitHub request handlers can live under `app/api/github/` and reuse a client in `lib/github/server.ts`.
- Keep request handlers focused on session checks, input validation, and returning results. Put repository sync and analysis logic in modules the API and worker can reuse.
- Name records by their role and source. Use names such as `RepositorySync`, `AnalysisRun`, `SkillClaim`, and `SelfReportedAchievement` where those distinctions matter.
- Add schema changes through migrations. Include ownership, uniqueness, and relationship constraints where appropriate. Consider how each migration affects records and jobs created before the change.

## Authentication, access, and privacy

- Resolve the student from the authenticated session. Check ownership before every protected read or write, including nested records such as evidence linked to an analysis. Apply the same checks to requests made directly to the API.
- Give administrators only the permissions needed for approved account and system health actions. Keep GitHub credentials server-side and out of browser responses, logs, fixtures, and AI requests. Store secrets in the deployment environment or a server-side secret store.
- Request the minimum read-only GitHub permissions needed for the current feature. Apply repository eligibility rules on the server during both sync and analysis.
- Require explicit confirmation for GitHub disconnection and account deletion. After either action, check account or connection state before an active job fetches additional data or publishes results. Follow the agreed retention policy for stored data and backups.

## Sync and background jobs

- Fetch and validate all GitHub result pages before applying a sync. Update repositories in one transaction using the GitHub repository ID and connection ID. Preserve the previous list when any fetch or write fails.
- Allow one active sync per connection. Use a claim or equivalent check so an expired attempt cannot overwrite a more recent result.
- Give retried jobs a stable identity. Retrying analysis, recommendations, or deletion should leave the same final state as processing the job once.
- Record job status and failure categories so the UI can offer an appropriate retry, reconnect, or next action. Preserve previous successful analysis and recommendation results when a new attempt fails.
- Keep technical error details in restricted logs. Show students messages that explain what happened and what they can do next.

## Analysis and skill evidence

- Treat repository content as untrusted project data. Apply file selection and size limits before analysis. Filter sensitive files, and keep instructions found inside repositories from directing application actions or changing access permissions.
- Validate structured AI output on the server. Check that cited files and locations belong to the analysed repository revision and to the evidence supplied for that run.
- Show the evidence behind each inferred skill and the project finding behind each recommendation. Label candidates with insufficient evidence **Unverified**. Automated checks verify that evidence references are present and valid. Manual review verifies that the evidence actually supports the claim.
- Keep inferred skills and student-supplied corrections distinguishable. Preserve corrections and rejections when a project is analysed again.

## Dashboard and accessibility

- Give each dashboard section its own loading, empty, success, and error states. Keep saved projects, skills, and achievements available while a refresh runs.
- Label self-reported entries and inferred skills where students see them. Explain what a student can do when a section has no data.
- Use semantic HTML, visible focus indicators, labelled controls, and keyboard-accessible actions. Announce important status changes such as sync completion or validation errors. Test core workflows at the target screen widths and in each supported browser.

## Verification

| Change | Checks to run |
| --- | --- |
| Authentication, permissions, or administration | Test with two student accounts, a signed-out session, and an administrator where applicable. Verify ownership checks, denied requests, and that credentials stay out of responses and logs. |
| GitHub connection or sync | Check denied consent, pagination, ten consecutive syncs, a repository rename, a failed page, overlapping requests, and disconnection during a sync. |
| Analysis, skills, or recommendations | Check empty and inaccessible repositories, invalid model output, unsupported evidence, provider failure, safe retries, and preservation of student corrections. Record analysis time and variable cost for the pilot benchmarks. |
| Dashboard or manual records | Check loading and empty states, invalid fields, editing and removal, keyboard navigation, responsive layout, and supported browsers. |
| Account deletion or data retention | Check confirmation, access revocation, safe cleanup retries, and handling of queued or running jobs. Verify recovery and retention behaviour in a backup restoration exercise. |

Use the exact targets in [requirements](REQUIREMENTS.md) and the [pilot verification steps](ROADMAP.md#pilot-verification). During planning, check relative Markdown links, heading anchors, and requirement and decision references. Once the app is scaffolded, add the verified install, run, lint, test, and build commands here.

Before committing, review the staged changes for credentials, personal data, and unrelated files. Record completed checks and any remaining gaps in the [progress log](PROGRESS.md). Update the [decision log](DECISIONS.md) when a significant technical choice changes.
