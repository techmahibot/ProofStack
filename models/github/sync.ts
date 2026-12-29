import "server-only";
import { randomUUID } from "node:crypto";
import { adminClient } from "@/models/supabase/admin";
import { fetchPublicRepositories } from "@/models/github/repositories";

export async function syncRepositories(studentId: string) {
  const client = adminClient();
  if (!client) return "github-setup";
  const claim = randomUUID();
  const { data: id, error } = await client.rpc("claim_github_sync", { p_student: studentId, p_claim: claim });
  if (error) return "sync-failed";
  if (id === null) {
    const connection = await client.from("github_connections")
      .select("student_id").eq("student_id", studentId).maybeSingle();
    if (connection.error) return "sync-failed";
    return connection.data ? "sync-in-progress" : "connect-first";
  }

  try {
    if (!Number.isSafeInteger(id)) return "sync-failed";
    const snapshot = await fetchPublicRepositories(id, AbortSignal.timeout(20_000));
    const result = await client.rpc("finish_github_sync", {
      p_student: studentId, p_claim: claim, p_login: snapshot.login, p_repos: snapshot.repositories,
    });
    return !result.error && result.data === true ? "synced" : "sync-failed";
  } catch {
    return "sync-failed";
  } finally {
    // A failed cleanup leaves the lease to expire. The claim filter protects a newer attempt.
    await client.from("github_connections").update({ sync_claim: null, sync_expires_at: null })
      .eq("student_id", studentId).eq("sync_claim", claim);
  }
}
