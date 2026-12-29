import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { appUrl, authConfig } from "@/models/config";

export async function sessionClient() {
  const config = authConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: appUrl().startsWith("https:") },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (entries) => {
        try {
          for (const { name, value, options } of entries) jar.set(name, value, options);
        } catch {
          // Server Components are read-only. The proxy persists refreshed cookies.
        }
      },
    },
  });
}

export async function studentSession() {
  const client = await sessionClient();
  if (!client) return null;
  const { data, error } = await client.auth.getClaims();
  const id = data?.claims.sub;
  return !error && typeof id === "string" ? { client, id } : null;
}
