# ProofStack

ProofStack gives students a private dashboard for the work they build on GitHub. Create a ProofStack account, connect GitHub, and bring your public repositories into one place.

## What's in the first milestone

- Email-and-password registration, sign-in, and sign-out.
- GitHub account linking through a GitHub App.
- Manual sync of public repositories you own, including public forks. The dashboard shows repository names, links, descriptions, and the last successful sync.
- A private dashboard. Repeat syncs update existing entries, and a failed sync preserves the previous list.

**Status.** This is a source preview for local setup and feedback. Build, type, and automated data checks are available. A live Supabase and GitHub provider walkthrough is pending. Analysis, recommendations, manual records, disconnection, and account deletion are on the [roadmap](docs/ROADMAP.md).

## Run locally

1. Install Node.js 22.18 or later, then clone and install.

   ```sh
   git clone https://github.com/techmahibot/ProofStack.git
   cd ProofStack
   npm ci
   cp .env.example .env.local
   ```

2. Create a Supabase project, enable email sign-up, and add `http://localhost:3000/auth/confirm` to its allowed Auth redirect URLs. Set its Site URL to `http://localhost:3000` for local development. Apply the [database migration](supabase/migrations/202612290001_milestone_one.sql) once in the SQL editor or via the Supabase CLI.
3. Register a GitHub App with `http://localhost:3000/api/github/callback` as its callback URL. Leave webhook delivery disabled for this milestone. Use the App client ID and client secret. The app verifies identity with the user authorization flow and reads only public repository metadata during sync.
4. Fill the values in `.env.local`, then start the app.

   | Variable | Value |
   | --- | --- |
   | `APP_URL` | The exact origin you use to open ProofStack. Keep `http://localhost:3000` for the callbacks above. |
   | `SUPABASE_URL` | Supabase project URL. |
   | `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable API key. |
   | `SUPABASE_SECRET_KEY` | Server-side Supabase secret key. |
   | `GITHUB_CLIENT_ID` | GitHub App client ID. |
   | `GITHUB_CLIENT_SECRET` | Server-side GitHub App client secret. |

   ```sh
   npm run dev
   ```

Open [localhost:3000](http://localhost:3000). If email confirmation is enabled, open the confirmation link in the same browser. Keep `.env.local` private.

## Verify the build

```sh
npm test
npm run typecheck
npm run build
```

The models live in `models/`, request and page orchestration in `controllers/`, and the interface in `views/`. The Next.js `app/` directory provides framework entry points.

## Feedback

If you try ProofStack, [open an issue](https://github.com/techmahibot/ProofStack/issues) about what worked or where setup got in your way. If the project is useful to you, starring the repository helps others find it.

## Project documents

| Document | What it covers |
| --- | --- |
| [Requirements](docs/REQUIREMENTS.md) | Pilot scope, acceptance criteria, and open decisions |
| [Roadmap](docs/ROADMAP.md) | Build milestones, pilot verification, and demo |
| [Technology choices](docs/TECH_STACK.md) | Proposed stack, alternatives, and what to validate |
| [Architecture](docs/ARCHITECTURE.md) | User journey, request flow, and data model |
| [Engineering practices](docs/BEST_PRACTICES.md) | Coding conventions and verification |
| [Decision log](docs/DECISIONS.md) | Project choices and when to revisit them |
| [Progress log](docs/PROGRESS.md) | Completed work, open questions, and next actions |
| [AI context](AI_CONTEXT.md) | Project brief and current priorities for coding assistants |
| [Assistant instructions](AGENTS.md) | How coding assistants should work in this repository |
