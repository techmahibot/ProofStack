import { authenticate } from "@/controllers/auth/actions";
import { Submit } from "@/views/submit";

const messages: Record<string, string> = {
  setup: "Configure Supabase to enable sign-in.",
  "invalid-input": "Enter a valid email and password. Use at least 8 characters when registering.",
  "registration-failed": "Registration could not be completed. Check your details or try signing in.",
  "sign-in-failed": "Sign-in failed. Check your credentials and confirm your email if asked.",
  "confirm-email": "Check your inbox and open the confirmation link in this browser.",
  "confirmation-failed": "This confirmation link could not be used. Try signing in or registering again.",
};

export function HomeView({ notice, configured }: { notice?: string; configured: boolean }) {
  const message = notice && Object.hasOwn(messages, notice) ? messages[notice] : null;
  return (
    <div className="landing">
      <section className="intro">
        <p className="wordmark">ProofStack</p>
        <h1>Your projects in one place.</h1>
        <p>Connect GitHub and keep a current list of your public repositories on a private dashboard.</p>
      </section>
      <section className="panel" aria-labelledby="account-heading">
        <h2 id="account-heading">Your account</h2>
        {message && <p className="notice" role="status">{message}</p>}
        {configured ? (
          <form action={authenticate} className="form">
            <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
            <label>Password<input name="password" type="password" required maxLength={128} /></label>
            <div className="actions">
              <Submit intent="login">Sign in</Submit>
              <Submit intent="register" secondary>Create account</Submit>
            </div>
          </form>
        ) : <p className="notice" role="status">Configure Supabase to enable sign-in.</p>}
      </section>
    </div>
  );
}
