import { AppFrame } from "@/components/AppFrame";
import { ConfigCard } from "@/components/ConfigCard";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import {
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default function LandingPage() {
  if (!hasSupabaseEnv() || !hasServiceRoleEnv()) {
    return (
      <AppFrame
        eyebrow="Ember"
        title="A quieter place to begin."
        description="Connect Supabase first, then the entry flow can open the way it is supposed to."
      >
        <ConfigCard />
      </AppFrame>
    );
  }

  return (
    <main className="landing-shell">
      <OnboardingFlow />
    </main>
  );
}
