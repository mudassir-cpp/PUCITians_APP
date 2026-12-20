-- PUCITians campus schema for the Supabase SQL editor.
-- Run this once in Dashboard -> SQL Editor.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  roll_number text not null default '',
  role text not null default 'Student' check (role in ('Student', 'Teacher', 'Admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id bigint generated always as identity primary key,
  title text not null,
  invite_code text not null unique,
  program text not null default '',
  batch int not null default 0,
  section text not null default '',
  teacher_name text not null default '',
  teacher_email text not null default '',
  teacher_id uuid references public.profiles (id),
  meet_day int not null default 1,
  meet_time text not null default '09:00',
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (class_id, student_id)
);

create table if not exists public.class_assistants (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  unique (class_id, user_id)
);

create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  author_id uuid references public.profiles (id),
  title text not null,
  body text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.announcement_comments (
  id bigint generated always as identity primary key,
  announcement_id bigint not null references public.announcements (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.announcement_reads (
  id bigint generated always as identity primary key,
  announcement_id bigint not null references public.announcements (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  read_at timestamptz not null default now(),
  unique (announcement_id, user_id)
);

create table if not exists public.materials (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  title text not null,
  kind text not null default 'Link',
  url text not null default '',
  storage_path text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.assignments (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  title text not null,
  details text not null default '',
  due_at timestamptz not null,
  allow_late boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.assignment_submissions (
  id bigint generated always as identity primary key,
  assignment_id bigint not null references public.assignments (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  file_name text not null default '',
  storage_path text not null default '',
  submitted_at timestamptz not null default now(),
  is_late boolean not null default false,
  unique (assignment_id, student_id)
);

create table if not exists public.mark_columns (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  name text not null,
  visible_to_students boolean not null default false
);

create table if not exists public.mark_entries (
  id bigint generated always as identity primary key,
  column_id bigint not null references public.mark_columns (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  score numeric not null default 0,
  unique (column_id, student_id)
);

create table if not exists public.attendance_marks (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  present boolean not null default true,
  unique (class_id, student_id, day)
);

create table if not exists public.quizzes (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  title text not null,
  due_at timestamptz not null,
  prompt text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_index int not null default 0,
  scores_visible boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id bigint generated always as identity primary key,
  quiz_id bigint not null references public.quizzes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  score int not null default 0,
  total int not null default 1,
  submitted_at timestamptz not null default now(),
  unique (quiz_id, student_id)
);

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.wiki_posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.campus_notices (
  id bigint generated always as identity primary key,
  author_id uuid references public.profiles (id),
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id),
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  link text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() = 'Admin', false);
$$;

create or replace function public.can_manage_class(target bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
    or exists (
      select 1 from public.classes c
      where c.id = target
        and (
          c.teacher_id = auth.uid()
          or lower(c.teacher_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
        )
    )
    or exists (
      select 1 from public.class_assistants a
      where a.class_id = target and a.user_id = auth.uid()
    );
$$;

create or replace function public.can_access_class(target bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.can_manage_class(target)
    or exists (
      select 1 from public.enrollments e
      where e.class_id = target and e.student_id = auth.uid()
    );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  chosen text;
begin
  chosen := coalesce(new.raw_user_meta_data ->> 'role', 'Student');
  if chosen not in ('Student', 'Teacher', 'Admin') then
    chosen := 'Student';
  end if;
  if chosen = 'Admin' and new.email not in ('admin@pucit.edu.pk', 'coordinator@pucit.edu.pk') then
    chosen := 'Student';
  end if;

  insert into public.profiles (id, email, full_name, roll_number, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    upper(coalesce(new.raw_user_meta_data ->> 'roll_number', '')),
    chosen
  )
  on conflict (id) do nothing;

  update public.classes
  set teacher_id = new.id
  where lower(teacher_email) = lower(new.email);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.auto_enroll()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  roll text;
  program text;
  batch int;
  section text;
begin
  select roll_number into roll from public.profiles where id = auth.uid();
  if roll is null or roll = '' then
    return;
  end if;
  if roll !~* '^B(SE|IT|CS|AI|SAI)F(23|24|25|26)[MA][0-9]{1,4}$' then
    return;
  end if;
  if upper(substring(roll from 2 for 3)) = 'SAI' then
    program := 'AI';
  else
    program := upper(substring(roll from 2 for 2));
  end if;
  batch := substring(roll from 'F([0-9]{2})')::int;
  section := upper(substring(roll from 'F[0-9]{2}([MA])'));

  insert into public.enrollments (class_id, student_id)
  select c.id, auth.uid()
  from public.classes c
  where c.is_archived = false
    and c.program = program
    and c.batch = batch
    and (c.section = section or c.section = 'B')
  on conflict (class_id, student_id) do nothing;
end;
$$;

create or replace function public.join_class(invite text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  found bigint;
begin
  select id into found
  from public.classes
  where upper(invite_code) = upper(trim(invite))
    and is_archived = false;
  if found is null then
    raise exception 'No class uses that code.';
  end if;
  insert into public.enrollments (class_id, student_id)
  values (found, auth.uid())
  on conflict (class_id, student_id) do nothing;
  return found;
end;
$$;

create or replace function public.link_teacher_classes()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.classes
  set teacher_id = auth.uid()
  where lower(teacher_email) = lower(coalesce(auth.jwt() ->> 'email', ''));
end;
$$;

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.enrollments enable row level security;
alter table public.class_assistants enable row level security;
alter table public.announcements enable row level security;
alter table public.announcement_comments enable row level security;
alter table public.announcement_reads enable row level security;
alter table public.materials enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.mark_columns enable row level security;
alter table public.mark_entries enable row level security;
alter table public.attendance_marks enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.chat_messages enable row level security;
alter table public.wiki_posts enable row level security;
alter table public.campus_notices enable row level security;
alter table public.activity_logs enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only an admin can change a role.';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
before update on public.profiles
for each row execute function public.protect_profile_role();

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

drop policy if exists "classes read" on public.classes;
create policy "classes read" on public.classes for select to authenticated
using (public.is_admin() or is_archived = false or public.can_manage_class(id));
drop policy if exists "classes admin write" on public.classes;
create policy "classes admin write" on public.classes for insert to authenticated
with check (public.is_admin());
drop policy if exists "classes manage update" on public.classes;
create policy "classes manage update" on public.classes for update to authenticated
using (public.can_manage_class(id))
with check (public.can_manage_class(id));

drop policy if exists "enrollments read" on public.enrollments;
create policy "enrollments read" on public.enrollments for select to authenticated
using (student_id = auth.uid() or public.can_manage_class(class_id));

drop policy if exists "assistants read" on public.class_assistants;
create policy "assistants read" on public.class_assistants for select to authenticated
using (public.can_access_class(class_id));
drop policy if exists "assistants manage" on public.class_assistants;
create policy "assistants manage" on public.class_assistants for all to authenticated
using (public.can_manage_class(class_id))
with check (public.can_manage_class(class_id));

drop policy if exists "announcements read" on public.announcements;
create policy "announcements read" on public.announcements for select to authenticated
using (public.can_access_class(class_id));
drop policy if exists "announcements manage" on public.announcements;
create policy "announcements manage" on public.announcements for all to authenticated
using (public.can_manage_class(class_id))
with check (public.can_manage_class(class_id));

drop policy if exists "comments read" on public.announcement_comments;
create policy "comments read" on public.announcement_comments for select to authenticated
using (
  exists (
    select 1 from public.announcements a
    where a.id = announcement_id and public.can_access_class(a.class_id)
  )
);
drop policy if exists "comments insert" on public.announcement_comments;
create policy "comments insert" on public.announcement_comments for insert to authenticated
with check (
  author_id = auth.uid()
  and exists (
    select 1 from public.announcements a
    where a.id = announcement_id and public.can_access_class(a.class_id)
  )
);

drop policy if exists "reads own" on public.announcement_reads;
create policy "reads own" on public.announcement_reads for all to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid());
drop policy if exists "reads class" on public.announcement_reads;
create policy "reads class" on public.announcement_reads for select to authenticated
using (
  exists (
    select 1 from public.announcements a
    where a.id = announcement_id and public.can_manage_class(a.class_id)
  )
);

drop policy if exists "materials read" on public.materials;
create policy "materials read" on public.materials for select to authenticated
using (public.can_access_class(class_id));
drop policy if exists "materials manage" on public.materials;
create policy "materials manage" on public.materials for all to authenticated
using (public.can_manage_class(class_id))
with check (public.can_manage_class(class_id));

drop policy if exists "assignments read" on public.assignments;
create policy "assignments read" on public.assignments for select to authenticated
using (public.can_access_class(class_id));
drop policy if exists "assignments manage" on public.assignments;
create policy "assignments manage" on public.assignments for all to authenticated
using (public.can_manage_class(class_id))
with check (public.can_manage_class(class_id));

drop policy if exists "submissions read" on public.assignment_submissions;
create policy "submissions read" on public.assignment_submissions for select to authenticated
using (
  student_id = auth.uid()
  or exists (
    select 1 from public.assignments a
    where a.id = assignment_id and public.can_manage_class(a.class_id)
  )
);
drop policy if exists "submissions student write" on public.assignment_submissions;
create policy "submissions student write" on public.assignment_submissions for insert to authenticated
with check (
  student_id = auth.uid()
  and exists (
    select 1
    from public.assignments a
    where a.id = assignment_id
      and public.can_access_class(a.class_id)
      and (a.allow_late or a.due_at >= now())
  )
);
drop policy if exists "submissions student update" on public.assignment_submissions;
create policy "submissions student update" on public.assignment_submissions for update to authenticated
using (student_id = auth.uid())
with check (student_id = auth.uid());

drop policy if exists "columns read" on public.mark_columns;
create policy "columns read" on public.mark_columns for select to authenticated
using (public.can_manage_class(class_id) or (visible_to_students and public.can_access_class(class_id)));
drop policy if exists "columns manage" on public.mark_columns;
create policy "columns manage" on public.mark_columns for all to authenticated
using (public.can_manage_class(class_id))
with check (public.can_manage_class(class_id));

drop policy if exists "entries read" on public.mark_entries;
create policy "entries read" on public.mark_entries for select to authenticated
using (
  exists (
    select 1 from public.mark_columns c
    where c.id = column_id
      and (
        public.can_manage_class(c.class_id)
        or (student_id = auth.uid() and c.visible_to_students)
      )
  )
);
drop policy if exists "entries manage" on public.mark_entries;
create policy "entries manage" on public.mark_entries for all to authenticated
using (
  exists (
    select 1 from public.mark_columns c
    where c.id = column_id and public.can_manage_class(c.class_id)
  )
)
with check (
  exists (
    select 1 from public.mark_columns c
    where c.id = column_id and public.can_manage_class(c.class_id)
  )
);

drop policy if exists "attendance read" on public.attendance_marks;
create policy "attendance read" on public.attendance_marks for select to authenticated
using (student_id = auth.uid() or public.can_manage_class(class_id));
drop policy if exists "attendance manage" on public.attendance_marks;
create policy "attendance manage" on public.attendance_marks for all to authenticated
using (public.can_manage_class(class_id))
with check (public.can_manage_class(class_id));

drop policy if exists "quizzes read" on public.quizzes;
create policy "quizzes read" on public.quizzes for select to authenticated
using (public.can_access_class(class_id));
drop policy if exists "quizzes manage" on public.quizzes;
create policy "quizzes manage" on public.quizzes for all to authenticated
using (public.can_manage_class(class_id))
with check (public.can_manage_class(class_id));

drop policy if exists "attempts read" on public.quiz_attempts;
create policy "attempts read" on public.quiz_attempts for select to authenticated
using (
  student_id = auth.uid()
  or exists (
    select 1 from public.quizzes q
    where q.id = quiz_id and public.can_manage_class(q.class_id)
  )
);
drop policy if exists "attempts insert" on public.quiz_attempts;
create policy "attempts insert" on public.quiz_attempts for insert to authenticated
with check (student_id = auth.uid());

drop policy if exists "chat read" on public.chat_messages;
create policy "chat read" on public.chat_messages for select to authenticated
using (public.can_access_class(class_id));
drop policy if exists "chat insert" on public.chat_messages;
create policy "chat insert" on public.chat_messages for insert to authenticated
with check (author_id = auth.uid() and public.can_access_class(class_id));

drop policy if exists "wiki read" on public.wiki_posts;
create policy "wiki read" on public.wiki_posts for select to authenticated
using (status = 'Approved' or author_id = auth.uid() or public.is_admin());
drop policy if exists "wiki insert" on public.wiki_posts;
create policy "wiki insert" on public.wiki_posts for insert to authenticated
with check (author_id = auth.uid() and status = 'Pending');
drop policy if exists "wiki admin update" on public.wiki_posts;
create policy "wiki admin update" on public.wiki_posts for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "notices read" on public.campus_notices;
create policy "notices read" on public.campus_notices for select to authenticated using (true);
drop policy if exists "notices admin" on public.campus_notices;
create policy "notices admin" on public.campus_notices for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "activity admin" on public.activity_logs;
create policy "activity admin" on public.activity_logs for select to authenticated
using (public.is_admin());
drop policy if exists "activity insert" on public.activity_logs;
create policy "activity insert" on public.activity_logs for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "notifications own" on public.notifications;
create policy "notifications own" on public.notifications for select to authenticated
using (user_id = auth.uid());
drop policy if exists "notifications update" on public.notifications;
create policy "notifications update" on public.notifications for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());
drop policy if exists "notifications insert" on public.notifications;
create policy "notifications insert" on public.notifications for insert to authenticated
with check (public.is_admin() or public.current_role() = 'Teacher');

insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict (id) do nothing;

drop policy if exists "materials upload" on storage.objects;
create policy "materials upload" on storage.objects for insert to authenticated
with check (bucket_id = 'materials' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "materials read own" on storage.objects;
create policy "materials read own" on storage.objects for select to authenticated
using (bucket_id = 'materials');

grant execute on function public.auto_enroll() to authenticated;
grant execute on function public.join_class(text) to authenticated;
grant execute on function public.link_teacher_classes() to authenticated;
grant execute on function public.current_role() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.can_manage_class(bigint) to authenticated;
grant execute on function public.can_access_class(bigint) to authenticated;
