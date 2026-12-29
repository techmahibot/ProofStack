"use server";

import { redirect } from "next/navigation";
import { appUrl } from "@/models/config";
import { sessionClient } from "@/models/supabase/session";

export async function authenticate(form: FormData) {
  const client = await sessionClient();
  if (!client) redirect("/?notice=setup");

  const email = form.get("email");
  const password = form.get("password");
  const intent = form.get("intent");
  if (typeof email !== "string" || typeof password !== "string" ||
      email.length > 254 || !email.includes("@") || password.length > 128 ||
      password.length < (intent === "register" ? 8 : 1)) {
    redirect("/?notice=invalid-input");
  }

  if (intent === "register") {
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: appUrl() + "/auth/confirm" },
    });
    if (error) redirect("/?notice=registration-failed");
    redirect(data.session ? "/dashboard" : "/?notice=confirm-email");
  }

  const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
  if (error) redirect("/?notice=sign-in-failed");
  redirect("/dashboard");
}

export async function signOut() {
  const client = await sessionClient();
  const result = await client?.auth.signOut({ scope: "local" });
  if (result?.error) redirect("/dashboard?notice=sign-out-failed");
  redirect("/");
}
