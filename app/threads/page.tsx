import { redirect } from "next/navigation";

import { AppFrame } from "@/components/AppFrame";
import { ConfigCard } from "@/components/ConfigCard";
import { ThreadPreview } from "@/components/ThreadPreview";
import { getThreadsForProfile } from "@/lib/data";
import {
  getViewerContext,
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default async function ThreadsPage() {
  if (!hasSupabaseEnv() || !hasServiceRoleEnv()) {
    return (
      <AppFrame
        eyebrow="Threads"
        title="Conversations stay hidden until both people choose otherwise."
        description="Finish configuration first, then the anonymous thread list can populate."
        bottomNav
      >
        <ConfigCard />
      </AppFrame>
    );
  }

  const viewer = await getViewerContext();

  if (!viewer) {
    redirect("/auth?next=/threads");
  }

  const threads = await getThreadsForProfile(viewer.profile);

  return (
    <AppFrame
      eyebrow="Threads"
      title="Conversations in the dark."
      description="No names. No avatars. Just the voices that kept finding each other."
      bottomNav
    >
      {threads.length > 0 ? (
        <div className="space-y-4">
          {threads.map((thread) => (
            <ThreadPreview key={thread.id} thread={thread} />
          ))}
        </div>
      ) : (
        <section className="surface-card rounded-[32px] px-5 py-5">
          <p className="serif-display text-[1.55rem] leading-9 text-[var(--text-primary)]">
            No active threads yet.
          </p>
          <p className="mt-3 text-[0.76rem] leading-6 text-[var(--text-secondary)]">
            When the same anonymous voice keeps pulling you back, a thread opens in
            the discover feed.
          </p>
        </section>
      )}
    </AppFrame>
  );
}
