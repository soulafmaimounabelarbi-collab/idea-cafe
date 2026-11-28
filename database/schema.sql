-- ============================================================
-- مخطط قاعدة البيانات لتطبيق "مقهى تبادل الأفكار" (Supabase / PostgreSQL)
-- ============================================================

create extension if not exists "pgcrypto";

-- ============================================================
-- 1) الملفات الشخصية (تمتد من auth.users)
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  email text unique not null,
  full_name text,
  role text not null default 'member' check (role in ('admin','member')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  skill_tag text,
  avatar_url text,
  bio text,
  force_password_reset boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 2) طلبات الانضمام (قبل إنشاء أي حساب)
-- ============================================================
create table public.join_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  skill_tag text,
  motivation text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references public.profiles(id),
  approved_profile_id uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- ============================================================
-- 3) الغرف (نفس الجدول يخدم أيضاً "طلب فتح غرفة جديدة" عبر status)
-- ============================================================
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text,
  owner_id uuid references public.profiles(id),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  cover_image_url text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 4) محتوى الغرف التعليمي (فيديو / صورة / PDF / رابط)
-- ============================================================
create table public.room_content (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  uploaded_by uuid references public.profiles(id),
  type text not null check (type in ('video','image','pdf','link')),
  title text,
  url text not null,
  description text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 5) رسائل الغرف الجماعية (سجل دائم للمحادثات الفورية)
-- ============================================================
create table public.room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  sender_id uuid references public.profiles(id),
  content text,
  attachment_url text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 6) الرسائل المباشرة (عضو <-> مسؤول)
-- ============================================================
create table public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id),
  receiver_id uuid not null references public.profiles(id),
  content text,
  attachment_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 7) الأنشطة العامة
-- ============================================================
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  activity_date timestamptz,
  created_by uuid references public.profiles(id),
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 8) الإعلانات
-- ============================================================
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text,
  image_url text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- ============================================================
-- 9) الاختبارات (Quizzes)
-- ============================================================
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.rooms(id),
  title text not null,
  description text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question_text text not null,
  options jsonb not null,            -- [{"id":"a","text":"..."}, {"id":"b","text":"..."}]
  correct_option_id text not null,
  order_index int not null default 0
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  answers jsonb,
  score numeric,
  completed_at timestamptz default now()
);

-- ============================================================
-- 10) الإشعارات الفورية
-- ============================================================
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  type text not null,
  title text,
  body text,
  related_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- الفهارس (Indexes)
-- ============================================================
create index idx_rooms_owner            on public.rooms(owner_id);
create index idx_room_content_room       on public.room_content(room_id);
create index idx_room_messages_room      on public.room_messages(room_id, created_at);
create index idx_direct_messages_pair    on public.direct_messages(sender_id, receiver_id);
create index idx_direct_messages_unread  on public.direct_messages(receiver_id, is_read);
create index idx_quiz_questions_quiz     on public.quiz_questions(quiz_id);
create index idx_quiz_attempts_quiz_user on public.quiz_attempts(quiz_id, user_id);
create index idx_notifications_user      on public.notifications(user_id, is_read);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles        enable row level security;
alter table public.rooms           enable row level security;
alter table public.room_content    enable row level security;
alter table public.room_messages   enable row level security;
alter table public.direct_messages enable row level security;
alter table public.activities      enable row level security;
alter table public.announcements   enable row level security;
alter table public.quizzes         enable row level security;
alter table public.quiz_questions  enable row level security;
alter table public.quiz_attempts   enable row level security;
alter table public.notifications   enable row level security;

-- دالة مساعدة: هل المستخدم الحالي أدمن؟
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- profiles: كل مستخدم يرى ملفه، الأدمن يرى الجميع
create policy "profiles_select" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());

-- rooms: الغرف المعتمدة تظهر للجميع، الغرفة المعلّقة تظهر لمالكها وللأدمن فقط
create policy "rooms_select" on public.rooms
  for select using (status = 'approved' or owner_id = auth.uid() or public.is_admin());
create policy "rooms_insert_member" on public.rooms
  for insert with check (owner_id = auth.uid());
create policy "rooms_update_owner_or_admin" on public.rooms
  for update using (owner_id = auth.uid() or public.is_admin());

-- room_content: يُعرض فقط ضمن غرفة معتمدة
create policy "room_content_select" on public.room_content
  for select using (
    exists (select 1 from public.rooms r where r.id = room_content.room_id and r.status = 'approved')
  );
create policy "room_content_insert_owner" on public.room_content
  for insert with check (
    exists (select 1 from public.rooms r where r.id = room_content.room_id and r.owner_id = auth.uid())
  );

-- room_messages: ضمن غرفة معتمدة فقط
create policy "room_messages_select" on public.room_messages
  for select using (
    exists (select 1 from public.rooms r where r.id = room_messages.room_id and r.status = 'approved')
  );
create policy "room_messages_insert_self" on public.room_messages
  for insert with check (sender_id = auth.uid());

-- direct_messages: فقط طرفا المحادثة
create policy "direct_messages_select" on public.direct_messages
  for select using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "direct_messages_insert_self" on public.direct_messages
  for insert with check (sender_id = auth.uid());

-- activities / announcements: قراءة عامة، كتابة للأدمن فقط
create policy "activities_select_all" on public.activities
  for select using (is_published = true or public.is_admin());
create policy "activities_write_admin" on public.activities
  for insert with check (public.is_admin());
create policy "activities_update_admin" on public.activities
  for update using (public.is_admin());

create policy "announcements_select_all" on public.announcements
  for select using (true);
create policy "announcements_write_admin" on public.announcements
  for insert with check (public.is_admin());

-- quizzes / quiz_questions: قراءة لأعضاء الغرفة المعتمدة، كتابة لمالك الغرفة
create policy "quizzes_select" on public.quizzes
  for select using (
    room_id is null
    or exists (select 1 from public.rooms r where r.id = quizzes.room_id and r.status = 'approved')
  );
create policy "quiz_questions_select" on public.quiz_questions
  for select using (
    exists (select 1 from public.quizzes q where q.id = quiz_questions.quiz_id)
  );

-- quiz_attempts: كل عضو يرى محاولاته فقط
create policy "quiz_attempts_select_own" on public.quiz_attempts
  for select using (user_id = auth.uid() or public.is_admin());
create policy "quiz_attempts_insert_self" on public.quiz_attempts
  for insert with check (user_id = auth.uid());

-- notifications: كل مستخدم يرى إشعاراته فقط
create policy "notifications_select_own" on public.notifications
  for select using (user_id = auth.uid());
create policy "notifications_update_own" on public.notifications
  for update using (user_id = auth.uid());

-- ملاحظة: العمليات الحساسة (الموافقة على الطلبات، إنشاء الحسابات، توليد كلمات السر)
-- تتم من السيرفر (Node.js) باستخدام Service Role Key التي تتجاوز RLS،
-- وليس من جهة العميل (Frontend) مباشرة.
