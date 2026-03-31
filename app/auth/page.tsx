import { redirect } from "next/navigation";

import { AppFrame } from "@/components/AppFrame";
import { AuthForm } from "@/components/AuthForm";
import { ConfigCard } from "@/components/ConfigCard";
import {
  getSessionUser,
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();

  if (user) {
    redirect("/home");
  }

  const resolvedSearchParams = await searchParams;
  const nextPath =
    typeof resolvedSearchParams.next === "string"
      ? resolvedSearchParams.next
      : "/home";

  return (
    <AppFrame
      eyebrow="Return"
      title="Come back in through the quiet door."
      description="Magic link only. No passwords to remember, nothing performative to maintain."
    >
      {hasSupabaseEnv() && hasServiceRoleEnv() ? (
        <AuthForm nextPath={nextPath} />
      ) : (
        <ConfigCard />
      )}
    </AppFrame>
  );
}
