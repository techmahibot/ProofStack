import { redirect } from "next/navigation";
import { githubConfig } from "@/models/config";
import { readDashboard } from "@/models/dashboard";
import { studentSession } from "@/models/supabase/session";
import { DashboardView } from "@/views/dashboard";

export default async function Dashboard({ searchParams }: {
  searchParams: Promise<{ notice?: string; page?: string }>;
}) {
  const session = await studentSession();
  if (!session) redirect("/");
  const { notice, page: requested } = await searchParams;
  const page = typeof requested === "string" && /^[1-9][0-9]{0,4}$/.test(requested) ? Number(requested) : 1;
  const data = await readDashboard(session.client, session.id, page);
  if (!data.loadFailed && page > data.totalPages) redirect("/dashboard");
  return <DashboardView {...data} page={page} notice={notice}
    canConnect={Boolean(githubConfig() && process.env.SUPABASE_SECRET_KEY)} />;
}
