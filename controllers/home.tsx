import { redirect } from "next/navigation";
import { authConfig } from "@/models/config";
import { studentSession } from "@/models/supabase/session";
import { HomeView } from "@/views/home";

export default async function Home({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (await studentSession()) redirect("/dashboard");
  const { notice } = await searchParams;
  return <HomeView notice={notice} configured={Boolean(authConfig())} />;
}
