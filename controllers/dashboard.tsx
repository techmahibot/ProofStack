import { redirect } from "next/navigation";
import { studentSession } from "@/models/supabase/session";
import { DashboardView } from "@/views/dashboard";

export default async function Dashboard() {
  if (!await studentSession()) redirect("/");
  return <DashboardView />;
}
