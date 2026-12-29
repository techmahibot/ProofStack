import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { appUrl } from "@/models/config";
import { githubApi, identity } from "@/models/github/repositories";

export const githubStateCookie = "proofstack_github_state";
export function githubCookieOptions() {
  return {
    httpOnly: true, sameSite: "lax" as const, secure: appUrl().startsWith("https:"),
    maxAge: 600, path: "/api/github/callback",
  };
}

type GithubConfig = { clientId: string; clientSecret: string; redirectUri: string };

export function githubAuthorization(config: GithubConfig, studentId: string) {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  }).toString();
  return { url, cookie: `${studentId}.${state}.${verifier}` };
}

export async function authorizedGithubIdentity(config: GithubConfig, code: string, verifier: string) {
  const signal = AbortSignal.timeout(10_000);
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new URLSearchParams({
      client_id: config.clientId, client_secret: config.clientSecret, code,
      redirect_uri: config.redirectUri, code_verifier: verifier,
    }),
    cache: "no-store", redirect: "error", signal,
  });
  const token = response.ok ? (await response.json()).access_token : null;
  if (typeof token !== "string" || !token) throw new Error("GitHub authorization failed.");
  return identity(await (await githubApi("/user", signal, token)).json());
}
