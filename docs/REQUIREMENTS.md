# ProofStack requirements

## Problem

Students build technical skills through coursework, personal projects, and other work. Evidence of those skills can be spread across GitHub repositories, project documents, and achievements recorded elsewhere. ProofStack gives students a private place to organise that work, see which skills their projects demonstrate, and identify specific improvements.

**Working assumption.** Students currently gather project links and describe their skills by hand when preparing résumés, portfolios, or applications. Validate this with prospective users by asking them to walk through a recent example, including how often they do it, what takes time, and what evidence they struggle to find.

## Functional requirements

### F01 — Register and sign in

As a student, I want to register and sign in so that I can securely access my personal profile.

- **Acceptance.** Given a registered student, when they enter valid credentials, ProofStack opens their personal dashboard.
- **Failure.** Invalid credentials display an error and grant no access.

### F02 — Connect GitHub

As a student, I want to connect my GitHub account so that I can import my technical work.

- **Acceptance.** Given a signed-in student, when they authorise access on GitHub, ProofStack connects their GitHub account with read-only repository access.
- **Failure.** Denied permission displays an error and imports no data.

### F03 — Synchronise GitHub repositories

As a student, I want to synchronise my GitHub repositories so that my project information stays current.

- **Acceptance.** Given a connected GitHub account, when the student requests a sync, ProofStack imports eligible, authorised repositories and updates existing records without creating duplicates.
- **Failure.** If a GitHub API request fails, ProofStack displays an error and preserves the existing repository data.

### F04 — Analyse projects

As a student, I want to analyse my projects so that I can understand their technical strengths and weaknesses.

- **Acceptance.** Given an imported repository, when the student requests analysis, ProofStack displays the technologies found, observations about documentation quality, and technical evidence from the repository.
- **Failure.** An empty or inaccessible repository displays an insufficient-data message. ProofStack generates no unsupported conclusions.

### F05 — Identify technical skills

As a student, I want to identify my technical skills so that I can understand the capabilities demonstrated through my projects.

- **Acceptance.** Given an analysed repository, when skill identification runs, ProofStack displays inferred skills with references to the files or other repository evidence that support them.
- **Insufficient evidence.** If available evidence does not substantiate a candidate skill, mark it **Unverified** and explain what evidence is missing. An unverified candidate does not count as an identified skill.

### F06 — View a personal dashboard

As a student, I want a dashboard so that I can access my projects, skills, and achievements in one place.

- **Acceptance.** When a signed-in student opens the dashboard, ProofStack displays their available projects, skills, and achievements. Each section identifies the source where relevant, such as GitHub import, inferred skill, or self-reported entry.
- **Empty state.** Sections with missing data explain how to get started. Other sections continue to display any available data.

### F07 — Receive personalised recommendations

As a student, I want personalised recommendations so that I can improve my projects and technical capabilities.

- **Acceptance.** Given an analysed project, when the student requests recommendations, ProofStack displays actionable suggestions and explains how each suggestion relates to the project analysis.
- **Failure.** If the AI service is unavailable, ProofStack displays an error and preserves previous recommendations.

### F08 — Add projects and achievements manually

As a student, I want to add projects and achievements manually so that I can document work outside GitHub.

- **Acceptance.** Given a signed-in student, when they submit valid project or achievement details, ProofStack saves the entry and labels it **Self-reported**.
- **Failure.** Missing required fields display validation errors and create no record.

### F09 — Edit or remove self-reported records

As a student, I want to edit or remove my manually added projects and achievements so that my profile stays accurate.

- **Acceptance.** Given a self-reported record they own, when the student submits valid changes or confirms removal, ProofStack updates or removes that record.
- **Failure.** Invalid input or missing ownership permission displays an error and leaves the record unchanged.

### F10 — Correct or reject inferred skills

As a student, I want to correct or reject automatically identified skills so that my profile accurately represents my capabilities.

- **Acceptance.** Given an inferred skill on their profile, when the student corrects or rejects it, ProofStack records the action. A replacement supplied by the student is labelled **Self-reported**, and a rejected skill is no longer listed among their current skills.
- **Failure.** An unauthorised modification displays an access-denied error and makes no changes.

### F11 — Disconnect GitHub

As a student, I want to disconnect my GitHub account so that I can control ProofStack's access to my repository data.

- **Acceptance.** Given a connected account, when the student confirms disconnection, ProofStack removes stored GitHub access credentials and stops future synchronisation. The retention policy defines what happens to previously imported data.
- **Failure.** An unauthorised or unconfirmed disconnection request makes no changes.

### F12 — Delete a ProofStack account

As a student, I want to delete my account so that I can control my personal information.

- **Acceptance.** When a signed-in student confirms deletion of their own account, ProofStack revokes account access and schedules associated data for deletion according to the retention policy.
- **Failure.** An unauthorised or unconfirmed deletion request makes no changes.

## Quality and access

| ID | Area | Requirement | Verification |
| --- | --- | --- | --- |
| N01 | Dashboard performance | At least 95% of dashboard requests complete within 2 seconds with 20 concurrent users and up to 50 projects per user. | Load testing |
| N02 | Analysis speed | At least 95% of repository analyses complete within 60 seconds with 5 concurrent analyses and up to 100 selected text files per repository. | Analysis execution logs |
| N03 | Security | Every protected endpoint rejects unauthenticated and unauthorised requests. | Access tests for every protected endpoint |
| N04 | Privacy | Zero private repositories are imported without explicit permission. | Test GitHub accounts with different repository access permissions |
| N05 | AI accuracy | At least 90% of generated skill claims are supported by repository evidence. | Manually assess 100 sampled claims against their cited evidence |
| N06 | Explainability | Every automatically identified skill includes a reference to supporting repository evidence. | Automatically validate identified skill records for evidence references |
| N07 | Usability | At least 9 out of 10 first-time users complete onboarding within 5 minutes without assistance. | Observe users from the start of registration through their first successful GitHub sync |
| N08 | Responsive layout | All core pages remain usable without unintended horizontal scrolling at widths from 360 px to 1920 px. | Responsive interface testing |
| N09 | Sync reliability | Zero duplicate repository records are created after 10 consecutive syncs of the same account. | Integration testing |
| N10 | Availability | ProofStack maintains at least 99% monthly uptime during normal pilot usage. | Automated uptime monitoring |
| N11 | Maintainability | Critical authentication, permission, and synchronisation modules achieve at least 80% branch coverage. | Automated coverage reports |
| N12 | Analysis cost | Average variable analysis cost stays below INR 5 per repository. | API usage and billing logs for 100 eligible repository analyses |
| N13 | Recoverability | ProofStack recovers from a simulated database failure within 4 hours with at most 24 hours of data loss. | Backup restoration testing |
| N14 | Accessibility | All core workflows meet applicable WCAG 2.2 AA accessibility criteria. | Automated and manual accessibility testing |
| N15 | Browser compatibility | All core features work on current stable versions of Chrome, Firefox, Safari, and Edge. | Cross-browser testing |

### Access rules

- Students can read and manage their own profiles, projects, skills, and achievements. They cannot access or modify another student's records.
- Administrators can manage accounts and monitor system health. They cannot access raw GitHub credentials.
- Unauthenticated visitors cannot access personal records.
- GitHub repository access is read-only. The proposed initial import scope is public repositories directly owned by the connected account, including owned public forks. Any later private repository import requires explicit permission. See [D02](DECISIONS.md#d02--sign-in-and-repository-scope).
- Verify these rules with two student accounts, an administrator account, and a signed-out session. Include cross-account reads, direct API requests, and unauthorised attempts to modify records.

## Scope

The pilot scope includes F01–F12 and N01–N15. The proposed delivery order follows the [roadmap](ROADMAP.md#build-milestones).

1. **Account and repository dashboard.** Build F01–F03 and the project list portion of F06.
2. **Project analysis and skills.** Add F04, F05, and F10, then display skills and evidence on the dashboard.
3. **Recommendations.** Add F07 using completed project analyses.
4. **Manual records.** Add and manage self-reported projects and achievements through F08 and F09, then complete the dashboard in F06.
5. **Account controls.** Include GitHub disconnection and account deletion through F11 and F12 before inviting pilot users.

## Open decisions

1. Confirm the first student cohort and what they need from the dashboard.
2. Define the required fields for manually added projects and achievements.
3. Decide which repository files are eligible for analysis, how the system selects up to 100 text files, and how it handles sensitive information discovered in those files.
4. Define retention periods for imported data, analysis results, recommendations, and backups after GitHub disconnection or account deletion.
5. Confirm whether any release will support private or organisation repositories, and what explicit permission would be required.
6. Define the administrator actions needed for the pilot and the data required for each action.
