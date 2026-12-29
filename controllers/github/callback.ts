import { type NextRequest, NextResponse } from "next/server";
import { appUrl, githubConfig } from "@/models/config";
import { authorizedGithubIdentity, githubCookieOptions, githubStateCookie } from "@/models/github/oauth";
import { adminClient } from "@/models/supabase/admin";
import { studentSession } from "@/models/supabase/session";

export async function GET(request: NextRequest) {
  const origin = appUrl();
  function finish(path: string) {
    const response = NextResponse.redirect(new URL(path, origin));
    response.cookies.set(githubStateCookie, "", { ...githubCookieOptions(), maxAge: 0 });
    return response;
  }

  const session = await studentSession();
  if (!session) return finish("/");
  const config = githubConfig();
  const database = adminClient();
  if (!config || !database) return finish("/dashboard?notice=github-setup");

  const [student, state, verifier] = (request.cookies.get(githubStateCookie)?.value ?? "").split(".");
  const params = request.nextUrl.searchParams;
  if (student !== session.id || !state || state !== params.get("state") || !verifier)
    return finish("/dashboard?notice=connection-failed");
  if (params.get("error") === "access_denied") return finish("/dashboard?notice=connection-denied");
  const code = params.get("code");
  if (!code) return finish("/dashboard?notice=connection-failed");

  try {
    const account = await authorizedGithubIdentity(config, code, verifier);
    const { data, error } = await database.rpc("link_github_account", {
      p_student: session.id, p_github_id: account.id, p_login: account.login,
    });
    if (error) return finish("/dashboard?notice=connection-failed");
    return finish(data ? "/dashboard?notice=connected" : "/dashboard?notice=already-linked");
  } catch {
    return finish("/dashboard?notice=connection-failed");
  }
}
