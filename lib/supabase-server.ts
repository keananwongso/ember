import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { DEFAULT_UNIVERSITY } from "@/lib/questions";
import type { AppUser } from "@/lib/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export function hasSupabaseEnv() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function hasServiceRoleEnv() {
  return Boolean(supabaseUrl && serviceRoleKey);
}

function assertSupabaseEnv() {
  if (!hasSupabaseEnv()) {
    throw new Error("Missing Supabase public environment variables.");
  }
}

function assertServiceRoleEnv() {
  if (!hasServiceRoleEnv()) {
    throw new Error("Missing Supabase service role environment variables.");
  }
}

export async function createServerSupabaseClient() {
  assertSupabaseEnv();

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot always mutate cookies during render.
        }
      },
    },
  });
}

export function createServiceRoleClient() {
  assertServiceRoleEnv();

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function getSessionUser() {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function ensureUserProfile(authUser: User) {
  if (!hasServiceRoleEnv()) {
    return null;
  }

  const service = createServiceRoleClient();
  const payload = {
    id: authUser.id,
    email: authUser.email ?? "",
    name:
      typeof authUser.user_metadata?.name === "string"
        ? authUser.user_metadata.name
        : null,
    university:
      typeof authUser.user_metadata?.university === "string"
        ? authUser.user_metadata.university
        : DEFAULT_UNIVERSITY,
  };

  await service.from("users").upsert(payload, {
    onConflict: "id",
    ignoreDuplicates: false,
  });

  const { data, error } = await service
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .single();

  if (error) {
    throw error;
  }

  return (data as AppUser | null) ?? null;
}

export async function getViewerContext() {
  const authUser = await getSessionUser();

  if (!authUser) {
    return null;
  }

  const profile = await ensureUserProfile(authUser);

  if (!profile) {
    return null;
  }

  return {
    authUser,
    profile,
    service: createServiceRoleClient(),
  };
}

export type ServiceClient = SupabaseClient;
