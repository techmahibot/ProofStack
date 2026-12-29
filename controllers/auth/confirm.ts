import { NextResponse } from "next/server";
import { appUrl } from "@/models/config";
import { sessionClient } from "@/models/supabase/session";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const client = await sessionClient();
  if (code && client) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/dashboard", appUrl()));
  }
  return NextResponse.redirect(new URL("/?notice=confirmation-failed", appUrl()));
}
