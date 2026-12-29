"use server";

import { redirect } from "next/navigation";
import { syncRepositories } from "@/models/github/sync";
import { studentSession } from "@/models/supabase/session";

export async function requestRepositorySync() {
  const session = await studentSession();
  if (!session) redirect("/");
  const notice = await syncRepositories(session.id);
  redirect(`/dashboard?notice=${notice}`);
}
