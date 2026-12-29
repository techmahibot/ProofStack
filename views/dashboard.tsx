import Link from "next/link";
import { signOut } from "@/controllers/auth/actions";
import { requestRepositorySync } from "@/controllers/github/actions";
import type { readDashboard } from "@/models/dashboard";
import { Submit } from "@/views/submit";

const messages: Record<string, string> = {
  connected: "GitHub connected. Sync to import your public repositories.",
  synced: "Repository list updated.",
  "sync-in-progress": "A sync is already running. Refresh the page in a moment.",
  "sync-failed": "Sync could not finish. Your previous list is still available. Try again in a moment.",
  "github-setup": "Configure the GitHub App and Supabase server key to connect GitHub.",
  "connect-first": "Connect GitHub before syncing.",
  "connection-denied": "GitHub permission was declined. No repositories were imported.",
  "connection-failed": "GitHub could not be connected. Start the connection again to retry.",
  "already-linked": "A different GitHub account is already connected to this profile.",
  "sign-out-failed": "Sign-out could not finish. Please try again.",
};

export function DashboardView({ connection, repositories, loadFailed, totalPages, page, notice, canConnect }:
  Awaited<ReturnType<typeof readDashboard>> & { page: number; notice?: string; canConnect: boolean }) {
  const message = notice && Object.hasOwn(messages, notice) ? messages[notice] : null;
  return (
    <section className="stack">
      <header className="dashboard-header">
        <div><p className="wordmark">ProofStack</p><h1>Project dashboard</h1></div>
        <form action={signOut}><Submit secondary>Sign out</Submit></form>
      </header>
      {message && <p className="notice" role="status">{message}</p>}
      {loadFailed ? <p className="notice" role="status">The dashboard could not load. <Link href="/dashboard">Try again</Link>.</p> : (
        <section className="panel stack" aria-labelledby="project-heading">
          <h2 id="project-heading">GitHub repositories</h2>
          {connection ? (
            <div className="actions">
              <p>Connected as <strong>@{connection.login}</strong></p>
              <form action={requestRepositorySync}><Submit>Sync repositories</Submit></form>
            </div>
          ) : canConnect ? (
            <form action="/api/github/connect" method="post"><button type="submit">Connect GitHub</button></form>
          ) : <p className="muted">GitHub connection is unavailable until local setup is complete.</p>}
          {connection?.last_synced_at && (
            <p className="muted">Last sync <time dateTime={connection.last_synced_at}>
              {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })
                .format(new Date(connection.last_synced_at))} UTC
            </time></p>
          )}
          {repositories.length ? (
            <ul className="repos">
              {repositories.map((repo) => (
                <li className="repo" key={repo.github_id}>
                  <a href={repo.url}>{repo.name}</a>
                  {repo.description && <p className="muted">{repo.description}</p>}
                </li>
              ))}
            </ul>
          ) : <p className="muted">{connection?.last_synced_at ? "No eligible public repositories were found."
            : connection ? "Sync once to import your public repositories."
            : "Connect your GitHub account to get started."}</p>}
          {totalPages > 1 && (
            <nav className="actions" aria-label="Repository pages">
              {page > 1 && <Link href={`/dashboard?page=${page - 1}`}>Previous</Link>}
              <span>Page {page} of {totalPages}</span>
              {page < totalPages && <Link href={`/dashboard?page=${page + 1}`}>Next</Link>}
            </nav>
          )}
        </section>
      )}
    </section>
  );
}
