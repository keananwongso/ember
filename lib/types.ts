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
};

export type FeedItem = {
  id: string;
  questionBody: string;
  body: string;
  aiResponse: string | null;
  createdAt: string;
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
  yesterdayResonanceCount: number;
  nextQuestion: QuestionRecord | null;
  feedPreview: FeedItem[];
};

export type DailyReminderRecipient = {
  id: string;
  email: string;
  firstName: string;
  yesterdayResonanceCount: number;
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
};

export type ThreadDetail = {
  id: string;
  answerSnippet: string;
  messages: ThreadMessageItem[];
  revealState: "private" | "requested" | "revealed";
  revealedName: string | null;
  currentUserName: string | null;
};
