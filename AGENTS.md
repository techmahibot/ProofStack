# ProofStack coding assistant instructions

## Before making changes

- Read [README.md](README.md), [AI_CONTEXT.md](AI_CONTEXT.md), and [the latest progress entry](docs/PROGRESS.md). Use [requirements](docs/REQUIREMENTS.md) and [decisions](docs/DECISIONS.md) to check scope and the status of proposed choices.
- Plan substantial changes before editing. Preserve existing conventions and unrelated work. Surface conflicts and confirm significant scope or stack changes before implementing them.
- Treat decisions marked **Proposed** as candidates. Check their status before scaffolding the app, adding dependencies, or committing to a GitHub integration.
- Run the checks relevant to the change. Report affected files, check results, and any untested behavior. Update the decision and progress logs when a change affects them.
- Avoid destructive Git operations and force-pushing.
- Follow the MVC layout. Use `models/` for data and domain logic, `controllers/` for actions and route orchestration, and `views/` for presentation. Keep Next.js entry points in `app/` thin.

## ProofStack pilot

- Use F01–F12 as the pilot scope and the [roadmap](docs/ROADMAP.md) for build order. The first milestone covers F01–F03 and the project list in F06. Later milestones add analysis, skill evidence, recommendations, manual records, and account controls. Check D01 and D02 before changing sign-in, repository eligibility, or sharing.
- Derive the student's identity from the server session. Verify ownership before reading a dashboard, managing a GitHub connection, or starting a sync. Keep credentials, GitHub access tokens, and personal data out of commits, fixtures, logs, and client responses.
- For changes to sync, preserve the previous list when any fetch or write fails. Use the GitHub repository ID to keep one entry per repository per connection, including after a rename. Prevent overlapping writes for the same connection.
- For analysis and account controls, follow the [architecture](docs/ARCHITECTURE.md) and verify evidence references, student corrections, safe job retries, and access changes after disconnection or account deletion.

## Project checks

While the project is in planning, run these commands from the ProofStack root to find the documentation and locate requirement and decision references:

```sh
rg --files -g '*.md'
rg -n -g '*.md' '\b[FDN][0-9]{2}\b' .
```

Check that changed relative links and heading anchors resolve. Compare requirement and decision references with their definitions, and check that the roadmap covers F01–F12 and N01–N15.

Use the commands in [engineering practices](docs/BEST_PRACTICES.md). For authentication or access changes, verify with two student accounts and a signed-out session. For sync changes, verify a successful sync, a repeat sync, a rename, a failed page, and overlapping requests.
