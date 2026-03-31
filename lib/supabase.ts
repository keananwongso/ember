import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function hasSupabaseEnv() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

function assertSupabaseEnv() {
  if (!hasSupabaseEnv()) {
    throw new Error("Missing Supabase public environment variables.");
  }
}

export function createBrowserSupabaseClient() {
  assertSupabaseEnv();
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
