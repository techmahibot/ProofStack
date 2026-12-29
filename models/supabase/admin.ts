import "server-only";
import { createClient } from "@supabase/supabase-js";
import { authConfig } from "@/models/config";

export function adminClient() {
  const config = authConfig();
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!config || !secret) return null;
  return createClient(config.url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
