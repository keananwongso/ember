import { generateAiResponse } from "@/lib/claude";
import { getGreeting, getTodayKey, getYesterdayKey, isSameLocalDate } from "@/lib/date";
import { DEFAULT_UNIVERSITY, questions as fallbackQuestions } from "@/lib/questions";
import {
  createServiceRoleClient,
  type ServiceClient,
} from "@/lib/supabase-server";
import type {
  AnswerRecord,
  AppUser,
  DailyReminderRecipient,
  FeedItem,
  HomeSummary,
  QuestionRecord,
  QuestionState,
  ThreadDetail,
  ThreadMessageItem,
  ThreadPreviewItem,
} from "@/lib/types";

type RawAnswerRow = AnswerRecord & {
  question?: QuestionRecord | QuestionRecord[] | null;
};

type RawThreadRow = {
  id: string;
  answer_id: string;
  initiator_id: string;
  recipient_id: string;
  initiator_revealed_at: string | null;
  recipient_revealed_at: string | null;
  created_at: string;
};

type RawThreadMessageRow = {
  id: string;
  thread_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

function getQuestionRelation(question: RawAnswerRow["question"]) {
  if (!question) {
    return null;
  }

  return Array.isArray(question) ? question[0] ?? null : question;
}

function toFallbackQuestion(sequenceOrder: number): QuestionRecord | null {
  const fallback = fallbackQuestions.find(
    (question) => question.sequence_order === sequenceOrder,
  );

  if (!fallback) {
    return null;
  }

  return {
    id: `fallback-${fallback.sequence_order}`,
    body: fallback.body,
    sequence_order: fallback.sequence_order,
  };
}

function snippetText(body: string, limit = 92) {
  const trimmed = body.trim();

  if (trimmed.length <= limit) {
    return trimmed;
  }

  return `${trimmed.slice(0, limit - 3).trimEnd()}...`;
}

function getFirstName(name: string | null, email: string) {
  if (name?.trim()) {
    return name.trim().split(/\s+/)[0];
  }

  const localPart = email.split("@")[0] ?? "there";
  const cleaned = localPart.replace(/[._-]+/g, " ").trim();

  if (!cleaned) {
    return "there";
  }

  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

async function getQuestionBySequence(
  service: ServiceClient,
  sequenceOrder: number,
) {
  const { data } = await service
    .from("questions")
    .select("*")
    .eq("sequence_order", sequenceOrder)
    .maybeSingle();

  return (data as QuestionRecord | null) ?? toFallbackQuestion(sequenceOrder);
}

async function getQuestionById(service: ServiceClient, questionId: string) {
  const { data } = await service
    .from("questions")
    .select("*")
    .eq("id", questionId)
    .maybeSingle();

  return (data as QuestionRecord | null) ?? null;
}

async function countResonances(service: ServiceClient, answerId: string) {
  const { count, error } = await service
    .from("resonances")
    .select("*", { head: true, count: "exact" })
    .eq("answer_id", answerId);

  if (error) {
    throw error;
  }

  return count ?? 0;
}

async function getPairResonanceCountMap(
  service: ServiceClient,
  viewerId: string,
) {
  const { data: resonanceRows, error } = await service
    .from("resonances")
    .select("answer_id")
    .eq("user_id", viewerId);

  if (error) {
    throw error;
  }

  const resonatedAnswerIds = (resonanceRows ?? []).map((row) => row.answer_id);

  if (resonatedAnswerIds.length === 0) {
    return {};
  }

  const { data: answerRows, error: answersError } = await service
    .from("answers")
    .select("id, user_id")
    .in("id", resonatedAnswerIds);

  if (answersError) {
    throw answersError;
  }

  return (answerRows ?? []).reduce<Record<string, number>>((accumulator, row) => {
    accumulator[row.user_id] = (accumulator[row.user_id] ?? 0) + 1;
    return accumulator;
  }, {});
}

async function getLatestAnswer(service: ServiceClient, viewerId: string) {
  const { data, error } = await service
    .from("answers")
    .select(
      "id, user_id, question_id, body, ai_response, is_anonymous, university, created_at, question:questions(id, body, sequence_order)",
    )
    .eq("user_id", viewerId)
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) {
    throw error;
  }

  return ((data ?? [])[0] as RawAnswerRow | undefined) ?? null;
}

export async function getQuestionStateForProfile(
  profile: AppUser,
): Promise<QuestionState> {
  const service = createServiceRoleClient();
  const latestAnswer = await getLatestAnswer(service, profile.id);

  if (latestAnswer) {
    const latestQuestion = getQuestionRelation(latestAnswer.question);

    if (isSameLocalDate(latestAnswer.created_at, getTodayKey())) {
      return {
        status: "answered",
        question: latestQuestion,
        answer: {
          ...latestAnswer,
          question: latestQuestion,
          resonanceCount: await countResonances(service, latestAnswer.id),
        },
      };
    }

    const nextQuestion = await getQuestionBySequence(
      service,
      (latestQuestion?.sequence_order ?? 0) + 1,
    );

    if (!nextQuestion) {
      return {
        status: "complete",
        question: null,
        answer: null,
      };
    }

    return {
      status: "ready",
      question: nextQuestion,
      answer: null,
    };
  }

  return {
    status: "ready",
    question: await getQuestionBySequence(service, 1),
    answer: null,
  };
}

export async function createAnswerForProfile({
  profile,
  body,
  questionId,
  questionSequence,
  aiResponse,
}: {
  profile: AppUser;
  body: string;
  questionId?: string | null;
  questionSequence?: number | null;
  aiResponse?: string | null;
}) {
  const service = createServiceRoleClient();
  const questionState = await getQuestionStateForProfile(profile);

  if (questionState.status === "answered") {
    throw new Error("Today's question has already been answered.");
  }

  if (questionState.status === "complete") {
    throw new Error("No questions remain in the current question bank.");
  }

  const resolvedQuestion =
    (questionId && !questionId.startsWith("fallback-")
      ? await getQuestionById(service, questionId)
      : null) ??
    (questionSequence ? await getQuestionBySequence(service, questionSequence) : null) ??
    questionState.question;

  if (!resolvedQuestion || resolvedQuestion.id.startsWith("fallback-")) {
    throw new Error("Questions are not seeded in Supabase yet.");
  }

  const reflection =
    aiResponse?.trim() ||
    (await generateAiResponse({
      answerBody: body,
      questionBody: resolvedQuestion.body,
    }));

  const { data, error } = await service
    .from("answers")
    .insert({
      user_id: profile.id,
      question_id: resolvedQuestion.id,
      body: body.trim(),
      ai_response: reflection,
      is_anonymous: true,
      university: profile.university || DEFAULT_UNIVERSITY,
    })
    .select(
      "id, user_id, question_id, body, ai_response, is_anonymous, university, created_at, question:questions(id, body, sequence_order)",
    )
    .single();

  if (error) {
    throw error;
  }

  const insertedAnswer = data as RawAnswerRow;

  return {
    ...insertedAnswer,
    question: getQuestionRelation(insertedAnswer.question),
    resonanceCount: 0,
  };
}

export async function getFeedForProfile(
  profile: AppUser,
  options?: {
    limit?: number;
    offset?: number;
  },
) {
  const service = createServiceRoleClient();
  const limit = options?.limit ?? 9;
  const offset = options?.offset ?? 0;
  const requestedCount = limit + 1;
  const start = offset;
  const end = offset + requestedCount - 1;

  const { data, error } = await service
    .from("answers")
    .select(
      "id, user_id, question_id, body, ai_response, is_anonymous, university, created_at, question:questions(id, body, sequence_order)",
    )
    .eq("university", profile.university)
    .neq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .range(start, end);

  if (error) {
    throw error;
  }

  const rows = (data as RawAnswerRow[] | null) ?? [];
  const hasMore = rows.length > limit;
  const pageRows = rows.slice(0, limit);
  const answerIds = pageRows.map((row) => row.id);
  const authorCounts = await getPairResonanceCountMap(service, profile.id);

  const resonanceMap: Record<string, number> = {};
  const resonatedSet = new Set<string>();

  if (answerIds.length > 0) {
    const { data: resonanceRows, error: resonanceError } = await service
      .from("resonances")
      .select("answer_id")
      .in("answer_id", answerIds);

    if (resonanceError) {
      throw resonanceError;
    }

    (resonanceRows ?? []).forEach((row) => {
      resonanceMap[row.answer_id] = (resonanceMap[row.answer_id] ?? 0) + 1;
    });

    const { data: viewerResonances, error: viewerResonancesError } = await service
      .from("resonances")
      .select("answer_id")
      .eq("user_id", profile.id)
      .in("answer_id", answerIds);

    if (viewerResonancesError) {
      throw viewerResonancesError;
    }

    (viewerResonances ?? []).forEach((row) => {
      resonatedSet.add(row.answer_id);
    });
  }

  const items: FeedItem[] = pageRows.map((row) => {
    const question = getQuestionRelation(row.question);
    const pairResonanceCount = authorCounts[row.user_id] ?? 0;

    return {
      id: row.id,
      questionBody: question?.body ?? "A question from earlier in the ember bank.",
      body: row.body,
      aiResponse: row.ai_response,
      createdAt: row.created_at,
      resonanceCount: resonanceMap[row.id] ?? 0,
      hasResonated: resonatedSet.has(row.id),
      pairResonanceCount,
      canStartThread: pairResonanceCount >= 3,
    };
  });

  return {
    items,
    hasMore,
  };
}

export async function toggleResonanceForProfile({
  profile,
  answerId,
  resonate,
}: {
  profile: AppUser;
  answerId: string;
  resonate: boolean;
}) {
  const service = createServiceRoleClient();
  const { data: answer, error: answerError } = await service
    .from("answers")
    .select("id, user_id, university")
    .eq("id", answerId)
    .single();

  if (answerError) {
    throw answerError;
  }

  if (answer.user_id === profile.id) {
    throw new Error("You can't resonate with your own answer.");
  }

  if (answer.university !== profile.university) {
    throw new Error("That answer belongs to a different campus feed.");
  }

  if (resonate) {
    const { error } = await service.from("resonances").upsert(
      {
        user_id: profile.id,
        answer_id: answerId,
      },
      {
        onConflict: "user_id,answer_id",
        ignoreDuplicates: false,
      },
    );

    if (error) {
      throw error;
    }
  } else {
    const { error } = await service
      .from("resonances")
      .delete()
      .eq("user_id", profile.id)
      .eq("answer_id", answerId);

    if (error) {
      throw error;
    }
  }

  return {
    answerId,
    resonanceCount: await countResonances(service, answerId),
    hasResonated: resonate,
  };
}

export async function getHomeSummary(profile: AppUser): Promise<HomeSummary> {
  const service = createServiceRoleClient();
  const questionState = await getQuestionStateForProfile(profile);
  const { items } = await getFeedForProfile(profile, {
    limit: 3,
    offset: 0,
  });

  const { data: answers, error } = await service
    .from("answers")
    .select("id, created_at")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(14);

  if (error) {
    throw error;
  }

  const yesterdayAnswer = (answers ?? []).find((answer) =>
    isSameLocalDate(answer.created_at, getYesterdayKey()),
  );

  return {
    user: profile,
    greeting: getGreeting(),
    yesterdayResonanceCount: yesterdayAnswer
      ? await countResonances(service, yesterdayAnswer.id)
      : 0,
    nextQuestion: questionState.question,
    feedPreview: items,
  };
}

function deriveRevealState(thread: RawThreadRow, viewerId: string) {
  const viewerIsInitiator = thread.initiator_id === viewerId;
  const viewerReveal = viewerIsInitiator
    ? thread.initiator_revealed_at
    : thread.recipient_revealed_at;
  const otherReveal = viewerIsInitiator
    ? thread.recipient_revealed_at
    : thread.initiator_revealed_at;

  if (viewerReveal && otherReveal) {
    return "revealed" as const;
  }

  if (viewerReveal || otherReveal) {
    return "requested" as const;
  }

  return "private" as const;
}

export async function createThreadForProfile(profile: AppUser, answerId: string) {
  const service = createServiceRoleClient();
  const { data: answer, error } = await service
    .from("answers")
    .select("id, user_id, university")
    .eq("id", answerId)
    .single();

  if (error) {
    throw error;
  }

  if (answer.user_id === profile.id) {
    throw new Error("You can't start a thread with your own answer.");
  }

  if (answer.university !== profile.university) {
    throw new Error("That answer belongs to another campus.");
  }

  const authorCounts = await getPairResonanceCountMap(service, profile.id);

  if ((authorCounts[answer.user_id] ?? 0) < 3) {
    throw new Error("A thread unlocks after three resonances with the same person.");
  }

  const { data: existingThreads, error: existingThreadsError } = await service
    .from("threads")
    .select("id, initiator_id, recipient_id")
    .eq("answer_id", answerId);

  if (existingThreadsError) {
    throw existingThreadsError;
  }

  const existing = (existingThreads ?? []).find((thread) => {
    const participants = [thread.initiator_id, thread.recipient_id];
    return participants.includes(profile.id) && participants.includes(answer.user_id);
  });

  if (existing) {
    return existing.id;
  }

  const { data: thread, error: threadError } = await service
    .from("threads")
    .insert({
      answer_id: answerId,
      initiator_id: profile.id,
      recipient_id: answer.user_id,
    })
    .select("id")
    .single();

  if (threadError) {
    throw threadError;
  }

  return thread.id;
}

export async function getThreadsForProfile(
  profile: AppUser,
): Promise<ThreadPreviewItem[]> {
  const service = createServiceRoleClient();
  const { data, error } = await service
    .from("threads")
    .select("*")
    .or(`initiator_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  const threads = (data as RawThreadRow[] | null) ?? [];

  if (threads.length === 0) {
    return [];
  }

  const answerIds = threads.map((thread) => thread.answer_id);
  const threadIds = threads.map((thread) => thread.id);

  const [{ data: answers }, { data: messages }] = await Promise.all([
    service.from("answers").select("id, body").in("id", answerIds),
    service
      .from("thread_messages")
      .select("id, thread_id, sender_id, body, created_at")
      .in("thread_id", threadIds)
      .order("created_at", { ascending: false }),
  ]);

  const answerMap = new Map((answers ?? []).map((answer) => [answer.id, answer.body]));
  const latestMessageMap = new Map<string, RawThreadMessageRow>();

  (messages as RawThreadMessageRow[] | null)?.forEach((message) => {
    if (!latestMessageMap.has(message.thread_id)) {
      latestMessageMap.set(message.thread_id, message);
    }
  });

  return threads.map((thread) => {
    const latestMessage = latestMessageMap.get(thread.id);

    return {
      id: thread.id,
      answerSnippet: snippetText(answerMap.get(thread.answer_id) ?? "An answer sparked this conversation."),
      lastMessage: latestMessage?.body ?? null,
      lastMessageAt: latestMessage?.created_at ?? thread.created_at,
      hasUnread: Boolean(latestMessage && latestMessage.sender_id !== profile.id),
      createdAt: thread.created_at,
      revealState: deriveRevealState(thread, profile.id),
    };
  });
}

export async function getThreadDetailForProfile(
  profile: AppUser,
  threadId: string,
): Promise<ThreadDetail | null> {
  const service = createServiceRoleClient();
  const { data, error } = await service
    .from("threads")
    .select("*")
    .eq("id", threadId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  const thread = (data as RawThreadRow | null) ?? null;

  if (!thread) {
    return null;
  }

  if (![thread.initiator_id, thread.recipient_id].includes(profile.id)) {
    return null;
  }

  const otherUserId =
    thread.initiator_id === profile.id ? thread.recipient_id : thread.initiator_id;

  const [{ data: answer }, { data: messages }, { data: otherUser }] = await Promise.all([
    service.from("answers").select("body").eq("id", thread.answer_id).single(),
    service
      .from("thread_messages")
      .select("id, thread_id, sender_id, body, created_at")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true }),
    deriveRevealState(thread, profile.id) === "revealed"
      ? service.from("users").select("name").eq("id", otherUserId).single()
      : Promise.resolve({ data: null as { name: string | null } | null }),
  ]);

  const messageItems: ThreadMessageItem[] = (
    (messages as RawThreadMessageRow[] | null) ?? []
  ).map((message) => ({
    id: message.id,
    senderId: message.sender_id,
    body: message.body,
    createdAt: message.created_at,
    isMine: message.sender_id === profile.id,
  }));

  return {
    id: thread.id,
    answerSnippet: snippetText(answer?.body ?? "An answer sparked this conversation.", 130),
    messages: messageItems,
    revealState: deriveRevealState(thread, profile.id),
    revealedName:
      deriveRevealState(thread, profile.id) === "revealed"
        ? otherUser?.name ?? "Someone"
        : null,
    currentUserName: profile.name,
  };
}

export async function createThreadMessageForProfile({
  profile,
  threadId,
  body,
}: {
  profile: AppUser;
  threadId: string;
  body: string;
}) {
  const service = createServiceRoleClient();
  const { data: thread, error: threadError } = await service
    .from("threads")
    .select("id, initiator_id, recipient_id")
    .eq("id", threadId)
    .single();

  if (threadError) {
    throw threadError;
  }

  if (![thread.initiator_id, thread.recipient_id].includes(profile.id)) {
    throw new Error("You don't belong to this thread.");
  }

  const trimmedBody = body.trim();

  if (!trimmedBody) {
    throw new Error("Message body is required.");
  }

  const { data, error } = await service
    .from("thread_messages")
    .insert({
      thread_id: threadId,
      sender_id: profile.id,
      body: trimmedBody,
    })
    .select("id, thread_id, sender_id, body, created_at")
    .single();

  if (error) {
    throw error;
  }

  const message = data as RawThreadMessageRow;

  return {
    id: message.id,
    senderId: message.sender_id,
    body: message.body,
    createdAt: message.created_at,
    isMine: true,
  };
}

export async function revealThreadForProfile(profile: AppUser, threadId: string) {
  const service = createServiceRoleClient();
  const { data, error } = await service
    .from("threads")
    .select("*")
    .eq("id", threadId)
    .single();

  if (error) {
    throw error;
  }

  const thread = data as RawThreadRow;

  if (![thread.initiator_id, thread.recipient_id].includes(profile.id)) {
    throw new Error("You don't belong to this thread.");
  }

  const isInitiator = thread.initiator_id === profile.id;
  const patch = isInitiator
    ? { initiator_revealed_at: thread.initiator_revealed_at ?? new Date().toISOString() }
    : { recipient_revealed_at: thread.recipient_revealed_at ?? new Date().toISOString() };

  const { error: updateError } = await service
    .from("threads")
    .update(patch)
    .eq("id", threadId);

  if (updateError) {
    throw updateError;
  }

  return getThreadDetailForProfile(profile, threadId);
}

export async function getDailyReminderRecipients(): Promise<DailyReminderRecipient[]> {
  const service = createServiceRoleClient();
  const lookbackDate = new Date();
  lookbackDate.setDate(lookbackDate.getDate() - 3);

  const [{ data: users, error: usersError }, { data: recentAnswers, error: answersError }] =
    await Promise.all([
      service.from("users").select("id, email, name"),
      service
        .from("answers")
        .select("id, user_id, created_at")
        .gte("created_at", lookbackDate.toISOString())
        .order("created_at", { ascending: false }),
    ]);

  if (usersError) {
    throw usersError;
  }

  if (answersError) {
    throw answersError;
  }

  const todayKey = getTodayKey();
  const yesterdayKey = getYesterdayKey();
  const answeredToday = new Set<string>();
  const yesterdayAnswerByUser = new Map<string, string>();

  (recentAnswers ?? []).forEach((answer) => {
    if (isSameLocalDate(answer.created_at, todayKey)) {
      answeredToday.add(answer.user_id);
    }

    if (
      !yesterdayAnswerByUser.has(answer.user_id) &&
      isSameLocalDate(answer.created_at, yesterdayKey)
    ) {
      yesterdayAnswerByUser.set(answer.user_id, answer.id);
    }
  });

  const yesterdayAnswerIds = Array.from(yesterdayAnswerByUser.values());
  const resonanceCountByAnswerId: Record<string, number> = {};

  if (yesterdayAnswerIds.length > 0) {
    const { data: resonances, error: resonancesError } = await service
      .from("resonances")
      .select("answer_id")
      .in("answer_id", yesterdayAnswerIds);

    if (resonancesError) {
      throw resonancesError;
    }

    (resonances ?? []).forEach((resonance) => {
      resonanceCountByAnswerId[resonance.answer_id] =
        (resonanceCountByAnswerId[resonance.answer_id] ?? 0) + 1;
    });
  }

  return (users ?? [])
    .filter((user) => Boolean(user.email) && !answeredToday.has(user.id))
    .map((user) => ({
      id: user.id,
      email: user.email,
      firstName: getFirstName(user.name, user.email),
      yesterdayResonanceCount: yesterdayAnswerByUser.has(user.id)
        ? resonanceCountByAnswerId[yesterdayAnswerByUser.get(user.id)!] ?? 0
        : 0,
    }));
}
