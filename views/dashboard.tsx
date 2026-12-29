import { signOut } from "@/controllers/auth/actions";
import { Submit } from "@/views/submit";

export function DashboardView() {
  return (
    <section className="panel stack">
      <h1>Project dashboard</h1>
      <p className="muted">Your GitHub projects will appear here after connection and sync.</p>
      <form action={signOut}><Submit secondary>Sign out</Submit></form>
    </section>
  );
}
