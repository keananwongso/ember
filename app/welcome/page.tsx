import { redirect } from "next/navigation";

import { AppFrame } from "@/components/AppFrame";
import { ConfigCard } from "@/components/ConfigCard";
import { WelcomeExperience } from "@/components/WelcomeExperience";
import {
  getViewerContext,
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default async function WelcomePage() {
  if (!hasSupabaseEnv() || !hasServiceRoleEnv()) {
    return (
      <AppFrame
        eyebrow="Welcome"
        title="Configuration comes first."
        description="Once the environment is connected, the first welcome can happen properly."
      >
        <ConfigCard />
      </AppFrame>
    );
  }

  const viewer = await getViewerContext();

  if (!viewer) {
    redirect("/");
  }

  if (viewer.profile.welcome_seen_at) {
    redirect("/home");
  }

  return (
    <main className="landing-shell">
      <WelcomeExperience />
    </main>
  );
}
