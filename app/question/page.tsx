import { redirect } from "next/navigation";

import { AppFrame } from "@/components/AppFrame";
import { ConfigCard } from "@/components/ConfigCard";
import { QuestionExperience } from "@/components/QuestionExperience";
import { getQuestionStateForProfile } from "@/lib/data";
import {
  getViewerContext,
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default async function QuestionPage() {
  if (!hasSupabaseEnv() || !hasServiceRoleEnv()) {
    return (
      <AppFrame
        eyebrow="Question"
        title="One question per day."
        description="Configuration comes first. Then the ritual can begin."
        bottomNav
      >
        <ConfigCard />
      </AppFrame>
    );
  }

  const viewer = await getViewerContext();

  if (!viewer) {
    redirect("/auth?next=/question");
  }

  const questionState = await getQuestionStateForProfile(viewer.profile);

  return (
    <AppFrame
      eyebrow="Question"
      title="One layer deeper."
      description="Answer once. Sit with it. Let the next question wait until tomorrow."
      bottomNav
    >
      <QuestionExperience initialState={questionState} />
    </AppFrame>
  );
}
