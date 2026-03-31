import { redirect } from "next/navigation";

import { AppFrame } from "@/components/AppFrame";
import { ConfigCard } from "@/components/ConfigCard";
import { DiscoverFeed } from "@/components/DiscoverFeed";
import { getFeedForProfile } from "@/lib/data";
import {
  getViewerContext,
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default async function DiscoverPage() {
  if (!hasSupabaseEnv() || !hasServiceRoleEnv()) {
    return (
      <AppFrame
        eyebrow="Discover"
        title="The anonymous campus fire."
        description="Once Supabase is wired, this becomes the resonance feed."
        bottomNav
      >
        <ConfigCard />
      </AppFrame>
    );
  }

  const viewer = await getViewerContext();

  if (!viewer) {
    redirect("/auth?next=/discover");
  }

  const feed = await getFeedForProfile(viewer.profile, {
    limit: 6,
    offset: 0,
  });

  return (
    <AppFrame
      eyebrow="Discover"
      title="Anonymous answers, same campus."
      description="Resonance is the only social mechanic here. Use it carefully."
      bottomNav
    >
      <DiscoverFeed initialItems={feed.items} initialHasMore={feed.hasMore} />
    </AppFrame>
  );
}
