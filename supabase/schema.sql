create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  name text,
  university text not null default 'UBC',
  current_streak integer not null default 0,
  last_answered_at timestamptz,
  welcome_seen_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  body text not null,
  sequence_order integer unique not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  body text not null,
  ai_response text,
  is_anonymous boolean not null default true,
  university text not null default 'UBC',
  reported_count integer not null default 0,
  is_hidden boolean not null default false,
  seed_answers boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists answers_user_question_unique
  on public.answers(user_id, question_id);
create index if not exists answers_university_created_at_idx
  on public.answers(university, created_at desc);
create index if not exists answers_user_created_at_idx
  on public.answers(user_id, created_at desc);

create table if not exists public.resonances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  answer_id uuid not null references public.answers(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique(user_id, answer_id)
);

create index if not exists resonances_answer_id_idx
  on public.resonances(answer_id);
create index if not exists resonances_user_id_idx
  on public.resonances(user_id);

create table if not exists public.threads (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.answers(id) on delete cascade,
  initiator_id uuid not null references public.users(id) on delete cascade,
  recipient_id uuid not null references public.users(id) on delete cascade,
  initiator_revealed_at timestamptz,
  recipient_revealed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique(answer_id, initiator_id, recipient_id),
  constraint threads_distinct_participants check (initiator_id <> recipient_id)
);

create index if not exists threads_answer_id_idx
  on public.threads(answer_id);
create index if not exists threads_initiator_id_idx
  on public.threads(initiator_id);
create index if not exists threads_recipient_id_idx
  on public.threads(recipient_id);

create table if not exists public.thread_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.threads(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  body text not null,
  reported_count integer not null default 0,
  is_hidden boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists thread_messages_thread_id_idx
  on public.thread_messages(thread_id, created_at desc);

create table if not exists public.crisis_logs (
  id uuid primary key default gen_random_uuid(),
  answer_hash text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.answer_reports (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.answers(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique(answer_id, user_id)
);

create table if not exists public.thread_message_reports (
  id uuid primary key default gen_random_uuid(),
  thread_message_id uuid not null references public.thread_messages(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique(thread_message_id, user_id)
);

create index if not exists answer_reports_answer_id_idx
  on public.answer_reports(answer_id);
create index if not exists answer_reports_user_id_idx
  on public.answer_reports(user_id);
create index if not exists thread_message_reports_message_id_idx
  on public.thread_message_reports(thread_message_id);
create index if not exists thread_message_reports_user_id_idx
  on public.thread_message_reports(user_id);

create table if not exists public.answer_response_ratings (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.answers(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  rating integer not null check (rating in (-1, 1)),
  created_at timestamptz not null default timezone('utc', now()),
  unique(answer_id, user_id)
);

create index if not exists answer_response_ratings_answer_id_idx
  on public.answer_response_ratings(answer_id);
create index if not exists answer_response_ratings_user_id_idx
  on public.answer_response_ratings(user_id);

alter table public.users
  add column if not exists current_streak integer not null default 0,
  add column if not exists last_answered_at timestamptz,
  add column if not exists welcome_seen_at timestamptz;

alter table public.answers
  add column if not exists reported_count integer not null default 0,
  add column if not exists is_hidden boolean not null default false,
  add column if not exists seed_answers boolean not null default false;

alter table public.thread_messages
  add column if not exists reported_count integer not null default 0,
  add column if not exists is_hidden boolean not null default false;

create or replace function public.handle_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, name, university)
  values (
    new.id,
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'name',
    coalesce(new.raw_user_meta_data ->> 'university', 'UBC')
  )
  on conflict (id) do update
    set email = excluded.email,
        name = coalesce(excluded.name, public.users.name),
        university = coalesce(excluded.university, public.users.university);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update on auth.users
for each row execute procedure public.handle_auth_user();

alter table public.users enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.resonances enable row level security;
alter table public.threads enable row level security;
alter table public.thread_messages enable row level security;
alter table public.crisis_logs enable row level security;
alter table public.answer_reports enable row level security;
alter table public.thread_message_reports enable row level security;
alter table public.answer_response_ratings enable row level security;

drop policy if exists "users_select_self" on public.users;
create policy "users_select_self"
on public.users
for select
using (auth.uid() = id);

drop policy if exists "users_insert_self" on public.users;
create policy "users_insert_self"
on public.users
for insert
with check (auth.uid() = id);

drop policy if exists "users_update_self" on public.users;
create policy "users_update_self"
on public.users
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "questions_read_authenticated" on public.questions;
create policy "questions_read_authenticated"
on public.questions
for select
using (auth.role() = 'authenticated');

drop policy if exists "answers_read_same_university" on public.answers;
create policy "answers_read_same_university"
on public.answers
for select
using (
  auth.role() = 'authenticated'
  and answers.is_hidden = false
  and exists (
    select 1
    from public.users viewer
    where viewer.id = auth.uid()
      and viewer.university = answers.university
  )
);

drop policy if exists "answers_insert_self" on public.answers;
create policy "answers_insert_self"
on public.answers
for insert
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.users viewer
    where viewer.id = auth.uid()
      and viewer.university = answers.university
  )
);

drop policy if exists "answers_update_self" on public.answers;
create policy "answers_update_self"
on public.answers
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "answers_delete_self" on public.answers;
create policy "answers_delete_self"
on public.answers
for delete
using (auth.uid() = user_id);

drop policy if exists "resonances_select_self" on public.resonances;
create policy "resonances_select_self"
on public.resonances
for select
using (auth.uid() = user_id);

drop policy if exists "resonances_insert_self" on public.resonances;
create policy "resonances_insert_self"
on public.resonances
for insert
with check (auth.uid() = user_id);

drop policy if exists "resonances_delete_self" on public.resonances;
create policy "resonances_delete_self"
on public.resonances
for delete
using (auth.uid() = user_id);

drop policy if exists "threads_select_participants" on public.threads;
create policy "threads_select_participants"
on public.threads
for select
using (auth.uid() in (initiator_id, recipient_id));

drop policy if exists "threads_insert_initiator" on public.threads;
create policy "threads_insert_initiator"
on public.threads
for insert
with check (auth.uid() = initiator_id and initiator_id <> recipient_id);

drop policy if exists "threads_update_participants" on public.threads;
create policy "threads_update_participants"
on public.threads
for update
using (auth.uid() in (initiator_id, recipient_id))
with check (auth.uid() in (initiator_id, recipient_id));

drop policy if exists "thread_messages_select_participants" on public.thread_messages;
create policy "thread_messages_select_participants"
on public.thread_messages
for select
using (
  thread_messages.is_hidden = false
  and
  exists (
    select 1
    from public.threads thread
    where thread.id = thread_messages.thread_id
      and auth.uid() in (thread.initiator_id, thread.recipient_id)
  )
);

drop policy if exists "thread_messages_insert_sender" on public.thread_messages;
create policy "thread_messages_insert_sender"
on public.thread_messages
for insert
with check (
  auth.uid() = sender_id
  and exists (
    select 1
    from public.threads thread
    where thread.id = thread_messages.thread_id
      and auth.uid() in (thread.initiator_id, thread.recipient_id)
  )
);

drop policy if exists "answer_reports_select_self" on public.answer_reports;
create policy "answer_reports_select_self"
on public.answer_reports
for select
using (auth.uid() = user_id);

drop policy if exists "answer_reports_insert_self" on public.answer_reports;
create policy "answer_reports_insert_self"
on public.answer_reports
for insert
with check (auth.uid() = user_id);

drop policy if exists "thread_message_reports_select_self" on public.thread_message_reports;
create policy "thread_message_reports_select_self"
on public.thread_message_reports
for select
using (auth.uid() = user_id);

drop policy if exists "thread_message_reports_insert_self" on public.thread_message_reports;
create policy "thread_message_reports_insert_self"
on public.thread_message_reports
for insert
with check (auth.uid() = user_id);

drop policy if exists "answer_response_ratings_select_self" on public.answer_response_ratings;
create policy "answer_response_ratings_select_self"
on public.answer_response_ratings
for select
using (auth.uid() = user_id);

drop policy if exists "answer_response_ratings_insert_self" on public.answer_response_ratings;
create policy "answer_response_ratings_insert_self"
on public.answer_response_ratings
for insert
with check (auth.uid() = user_id);

drop policy if exists "answer_response_ratings_update_self" on public.answer_response_ratings;
create policy "answer_response_ratings_update_self"
on public.answer_response_ratings
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

insert into public.questions (body, sequence_order)
values
  ('What''s something you believed about yourself before university that you''re not so sure about anymore?', 1),
  ('When do you feel most like yourself? What''s happening in those moments?', 2),
  ('What kind of person do you want to be by the end of this year? Not what you want to achieve -- who you want to be.', 3),
  ('What have you done recently that surprised even yourself?', 4),
  ('You got what you said you wanted. So why doesn''t it feel the way you thought it would?', 5),
  ('What if finding the right people is supposed to be this hard? What does that change?', 6),
  ('Someone who knows you well -- what do they see in you that you struggle to see in yourself?', 7),
  ('What would it mean to actually believe the best thing someone has ever said about you?', 8),
  ('Is there a version of you that other people can already see that you haven''t caught up to yet?', 9),
  ('When did someone say something about you that you dismissed, but secretly hoped was true?', 10),
  ('What''s something you''re quietly proud of that you never talk about?', 11),
  ('Is there something you''ve stopped needing other people''s approval for? What changed?', 12),
  ('What''s a version of success that belongs to someone else, not you?', 13),
  ('What would you keep doing even if absolutely nobody knew you were doing it?', 14),
  ('What would you do today if you knew nobody was watching and nobody would ever find out?', 15),
  ('Who are you waiting to find, and what would it look like to just become that person first?', 16),
  ('If your life had a throughline, one theme running through everything, what would it be?', 17),
  ('What does the person you''re becoming believe that the person you were doesn''t?', 18),
  ('What are you most afraid people would think if they really knew you?', 19),
  ('What''s something you know is true about yourself that you''ve been afraid to say out loud?', 20),
  ('Is the version of you that people see different from the one you are when you''re alone? Which one is more real?', 21),
  ('What did you give up to get here? Was it worth it?', 22),
  ('Who came before you to make you possible? What do you owe them, and what do you owe yourself?', 23),
  ('What are you telling yourself you''ll do in second year that you could just do now?', 24),
  ('What would you attempt right now if you truly believed you had nothing to lose?', 25),
  ('If you knew exactly how many times you had to fail before you''d succeed, would you start failing faster? What''s actually stopping you?', 26),
  ('There is a version of you that you know deep down will do something remarkable. What does that person believe that you are still working up to?', 27),
  ('What do you wish you had started earlier -- and what is stopping you from starting it right now?', 28),
  ('How do you know when you are ready enough to begin?', 29),
  ('What if you are already on the right path and the only thing left to do is trust it?', 30)
on conflict (sequence_order) do update
  set body = excluded.body;
