# ProofStack roadmap

## Foundation

- [x] Draft the expanded functional requirements (F01–F12) and quality targets (N01–N15).
- [ ] Validate the student workflow with prospective users and confirm the first pilot cohort.
- [x] Update the architecture, technology choices, and decision log to cover repository analysis, AI-generated results, manual records, and account deletion.
- [ ] Prototype ProofStack sign-in, account isolation, and read-only GitHub access. Confirm which repositories the integration can import.
- [ ] Define the file selection rules for analysis, the required fields for manual records, the data retention policy, and the administrator actions needed for the pilot.

See [requirements](REQUIREMENTS.md) for acceptance criteria and [decisions](DECISIONS.md) for the status of proposed choices.

## Build milestones

| Milestone | Requirements | Done when |
| --- | --- | --- |
| 1. Accounts and repository sync | F01–F03 and the project list in F06 | A student can register, sign in, connect GitHub with read-only access, and sync eligible repositories to a private dashboard. Repeated syncs create no duplicates. A failed sync preserves the previous list. |
| 2. Project analysis and skills | F04–F05, F10, and the skills section in F06 | A student can analyse a repository, see technologies and documentation findings, and inspect the evidence behind inferred skills. Insufficient evidence is labelled clearly. The student can correct or reject an inferred skill. |
| 3. Recommendations | F07 | An analysed project receives actionable suggestions with explanations tied to the analysis. If the AI service is unavailable, previous recommendations remain visible. |
| 4. Manual projects and achievements | F08–F09 and completion of F06 | A student can add, edit, and remove their own self-reported projects and achievements. The dashboard shows available projects, skills, and achievements and gives a next action for empty sections. |
| 5. Account and data controls | F11–F12 | A student can disconnect GitHub and stop future syncs. Confirmed account deletion revokes access and schedules data deletion under the retention policy. Unauthorised or unconfirmed requests make no changes. |

Milestone 1 is implemented as a source preview. The build and automated data checks pass. The live Supabase and GitHub walkthrough is pending.

Account and data controls must be ready before inviting pilot users.

## Pilot verification

| Area | Requirements | Evidence to record |
| --- | --- | --- |
| Access, privacy, and sync | N03, N04, N09 | Test every protected endpoint with signed-out and unauthorised requests. Check isolation between two student accounts and verify that administrators cannot access raw GitHub credentials. Test accounts with different repository permissions and confirm zero duplicates after 10 consecutive syncs. |
| Performance and analysis cost | N01, N02, N12 | Verify that at least 95% of dashboard requests finish within 2 seconds with 20 concurrent users and up to 50 projects each. Verify that at least 95% of analyses finish within 60 seconds with 5 concurrent analyses and up to 100 selected text files per repository. Confirm an average variable cost below INR 5 across 100 eligible analyses. |
| Skill evidence | N05, N06 | Automatically check that every identified skill cites repository evidence. Manually review 100 sampled claims and confirm that at least 90% are supported by the evidence they cite. |
| Onboarding and interface | N07, N08, N14, N15 | Confirm that at least 9 of 10 first-time users complete onboarding within 5 minutes without help. Check core workflows from 360 px to 1920 px, assess applicable WCAG 2.2 AA criteria, and test current stable Chrome, Firefox, Safari, and Edge. |
| Coverage and recovery | N11, N13 | Verify at least 80% branch coverage for critical authentication, permission, and sync modules. Run a backup restoration exercise and verify recovery within 4 hours with at most 24 hours of data loss. |
| Pilot availability | N10 | Enable uptime monitoring before launch. Measure availability during the pilot against the 99% monthly target and review the result after the first full month. |

Record test results, unresolved issues, and pilot feedback in the [progress log](PROGRESS.md).

## First pilot demo

1. Register, sign in, and connect a GitHub account. Sync twice and confirm each eligible repository appears once.
2. Analyse a repository. Open the evidence behind an inferred skill, then correct or reject the skill.
3. Generate a recommendation and show how it relates to the project analysis. Simulate an AI service failure and confirm the previous recommendation remains visible.
4. Add a self-reported project and achievement. Edit one entry, remove the other, and verify that the dashboard reflects both changes.
5. With a second student account, verify that the first student's records cannot be read or changed.
6. Disconnect GitHub and verify that future syncs stop. Confirm account deletion and verify that access is revoked and deletion is queued under the retention policy.

## Later versions

| Candidate | User benefit | Evidence needed to prioritise it |
| --- | --- | --- |
| Public portfolio or export | Share selected projects, skills, and achievements with reviewers. | Pilot students describe when they need to share their work and which format they use. |
| Private or organisation repositories | Include relevant work outside the initial public repository scope. | Pilot students identify important missing work, and the team confirms the required permissions and data handling. |
| Automatic background sync | Keep project lists current between visits. | Pilot students report stale data or frequent manual syncs. |
