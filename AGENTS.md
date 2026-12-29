# ProofStack coding assistant instructions

## Before making changes

- Read [README.md](README.md), [AI_CONTEXT.md](AI_CONTEXT.md), and [the latest progress entry](docs/PROGRESS.md). Use [requirements](docs/REQUIREMENTS.md) and [decisions](docs/DECISIONS.md) to check scope and the status of proposed choices.
- Plan substantial changes before editing. Preserve existing conventions and unrelated work. Surface conflicts and confirm significant scope or stack changes before implementing them.
- Treat decisions marked **Proposed** as candidates. Check their status before scaffolding the app, adding dependencies, or committing to a GitHub integration.
- Run the checks relevant to the change. Report affected files, check results, and any untested behavior. Update the decision and progress logs when a change affects them.
- Avoid destructive Git operations and force-pushing.

## ProofStack v1

- Use F01–F03 as the working scope. A student registers and signs in, connects one GitHub account, manually syncs eligible repositories, and views the results on a private dashboard. Check D01 and D02 before changing sign-in, repository eligibility, or sharing.
- Derive the student's identity from the server session. Verify ownership before reading a dashboard, managing a GitHub connection, or starting a sync. Keep credentials, GitHub access tokens, and personal data out of commits, fixtures, logs, and client responses.
- For changes to sync, preserve the previous list when any fetch or write fails. Use the GitHub repository ID to keep one entry per repository per connection, including after a rename. Prevent overlapping writes for the same connection.

## Project checks

While the project is in planning, run these commands from the ProofStack root to find the documentation and locate requirement and decision references:

```sh
rg --files -g '*.md'
rg -n -g '*.md' '\b(F0[1-3]|N01|D0[1-5])\b' .
```

Check that changed relative links and heading anchors resolve. Compare requirement and decision references with their definitions, and check that the roadmap demo still follows F01–F03.

Once the app has been scaffolded, use the verified commands in [engineering practices](docs/BEST_PRACTICES.md). For authentication or access changes, verify with two student accounts and a signed-out session. For sync changes, verify a successful sync, a repeat sync, a rename, a failed page, and overlapping requests.