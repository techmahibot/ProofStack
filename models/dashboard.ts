import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

const pageSize = 24;

export async function readDashboard(client: SupabaseClient, studentId: string, page: number) {
  const first = (page - 1) * pageSize;
  const [connection, repoResult] = await Promise.all([
    client.from("github_connections").select("login,last_synced_at")
      .eq("student_id", studentId).maybeSingle(),
    client.from("github_repositories").select("github_id,name,url,description", { count: "exact" })
      .eq("student_id", studentId).order("name").order("github_id").range(first, first + pageSize - 1),
  ]);
  return {
    connection: connection.data,
    repositories: repoResult.data ?? [],
    totalPages: Math.max(1, Math.ceil((repoResult.count ?? 0) / pageSize)),
    loadFailed: Boolean(connection.error || repoResult.error),
  };
}
