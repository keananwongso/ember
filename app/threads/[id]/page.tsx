import { notFound, redirect } from "next/navigation";

import { AppFrame } from "@/components/AppFrame";
import { ConfigCard } from "@/components/ConfigCard";
import { ThreadConversation } from "@/components/ThreadConversation";
import { getThreadDetailForProfile } from "@/lib/data";
import {
  getViewerContext,
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default async function ThreadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!hasSupabaseEnv() || !hasServiceRoleEnv()) {
    return (
      <AppFrame
        eyebrow="Thread"
        title="This conversation needs configuration first."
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

  const { id } = await params;
  const thread = await getThreadDetailForProfile(viewer.profile, id);

  if (!thread) {
    notFound();
  }

  return (
    <AppFrame
      eyebrow="Thread"
      title="Anonymous, until both decide otherwise."
      description="Say what kept bringing you back to this answer."
      bottomNav
    >
      <ThreadConversation threadId={id} initialThread={thread} />
    </AppFrame>
  );
}
