import { NextResponse } from "next/server";
import { appUrl, githubConfig } from "@/models/config";
import { githubAuthorization, githubCookieOptions, githubStateCookie } from "@/models/github/oauth";
import { adminClient } from "@/models/supabase/admin";
import { studentSession } from "@/models/supabase/session";

export async function POST(request: Request) {
  const origin = appUrl();
  if (request.headers.get("origin") !== origin) return new Response(null, { status: 403 });
  const session = await studentSession();
  if (!session) return NextResponse.redirect(new URL("/", origin), 303);
  const config = githubConfig();
  if (!config || !adminClient()) {
    return NextResponse.redirect(new URL("/dashboard?notice=github-setup", origin), 303);
  }

  const authorization = githubAuthorization(config, session.id);
  const response = NextResponse.redirect(authorization.url, 303);
  response.cookies.set(githubStateCookie, authorization.cookie, githubCookieOptions());
  return response;
}
