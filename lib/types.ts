import type { CrisisResource } from "@/lib/safety";

export type QuestionRecord = {
  id: string;
  body: string;
  sequence_order: number;
};

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  university: string;
  current_streak?: number;
  last_answered_at?: string | null;
  welcome_seen_at?: string | null;
  created_at: string;
};

export type AnswerRecord = {
  id: string;
  user_id: string;
  question_id: string;
  body: string;
  ai_response: string | null;
  is_anonymous: boolean;
  university: string;
  created_at: string;
  question?: QuestionRecord | null;
  crisis?: boolean;
  crisisResources?: CrisisResource[];
  responseRating?: -1 | 1 | null;
};

export type FeedItem = {
  id: string;
  questionBody: string;
  body: string;
  aiResponse: string | null;
  createdLabel: string;
  resonanceCount: number;
  hasResonated: boolean;
  pairResonanceCount: number;
  canStartThread: boolean;
};

export type QuestionState = {
  status: "ready" | "answered" | "complete";
  question: QuestionRecord | null;
  answer: (AnswerRecord & { resonanceCount: number }) | null;
};

export type HomeSummary = {
  user: AppUser;
  greeting: string;
  currentStreak: number;
  yesterdayResonanceCount: number;
  nextQuestion: QuestionRecord | null;
  feedPreview: FeedItem[];
};

export type DailyReminderRecipient = {
  id: string;
  email: string;
  firstName: string;
  yesterdayResonanceCount: number;
  missedThreeDays: boolean;
};

export type ThreadPreviewItem = {
  id: string;
  answerSnippet: string;
  lastMessage: string | null;
  lastMessageAt: string;
  hasUnread: boolean;
  createdAt: string;
  revealState: "private" | "requested" | "revealed";
};

export type ThreadMessageItem = {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
  isMine: boolean;
  isHidden?: boolean;
};

export type ThreadDetail = {
  id: string;
  answerSnippet: string;
  messages: ThreadMessageItem[];
  revealState: "private" | "requested" | "revealed";
  revealedName: string | null;
  currentUserName: string | null;
};
