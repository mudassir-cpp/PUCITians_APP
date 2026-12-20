import { readFileSync, writeFileSync } from 'node:fs';

const classes = JSON.parse(readFileSync(new URL('../data/Fall2026Classes.json', import.meta.url)));
const used = new Set();

function emailFor(name) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
  return `${slug}@pucit.edu.pk`;
}

function inviteFor(item) {
  const slug = item.title.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const prefix = `${item.program}${item.batch}${item.section}-`;
  const room = 32 - prefix.length;
  let code = prefix + slug.slice(0, room);
  let n = 2;
  while (used.has(code)) {
    const suffix = String(n);
    const trimmed = slug.slice(0, Math.max(1, room - suffix.length));
    code = prefix + trimmed + suffix;
    n += 1;
  }
  used.add(code);
  return code;
}

function sql(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

const teachers = new Map();
for (const item of classes) teachers.set(emailFor(item.teacher), item.teacher);

const cleanRows = classes.map((item, index) => {
  const email = emailFor(item.teacher);
  const code = inviteFor(item);
  const meetDay = 1 + (index % 6);
  const meetTime = `${String(8 + (index % 6)).padStart(2, '0')}:30`;
  return `insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select ${sql(item.title)}, ${sql(code)}, ${sql(item.program)}, ${item.batch}, ${sql(item.section)}, ${sql(item.teacher)}, ${sql(email)}, ${meetDay}, ${sql(meetTime)}
where not exists (select 1 from public.classes where invite_code = ${sql(code)});`;
});

const teacherSql = [...teachers.entries()].map(([email, name]) =>
  `select public.ensure_demo_user(${sql(email)}, 'Password@123', ${sql(name)}, '', 'Teacher');`
);

const out = `-- Demo users and Fall 2026 classes. Run after schema.sql.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create or replace function public.ensure_demo_user(
  user_email text,
  user_password text,
  full_name text,
  roll text,
  user_role text
) returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  new_id uuid := gen_random_uuid();
  password_hash text;
begin
  if exists (select 1 from auth.users where email = user_email) then
    return;
  end if;

  if exists (
    select 1
    from pg_extension e
    join pg_namespace n on n.oid = e.extnamespace
    where e.extname = 'pgcrypto' and n.nspname = 'extensions'
  ) then
    password_hash := extensions.crypt(user_password, extensions.gen_salt('bf'));
  else
    password_hash := public.crypt(user_password, public.gen_salt('bf'));
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000',
    new_id,
    'authenticated',
    'authenticated',
    user_email,
    password_hash,
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', full_name, 'roll_number', roll, 'role', user_role),
    now(),
    now(),
    '', '', '', ''
  );

  insert into auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(),
    new_id,
    jsonb_build_object('sub', new_id::text, 'email', user_email, 'email_verified', true),
    'email',
    new_id::text,
    now(),
    now(),
    now()
  );
end;
$$;

select public.ensure_demo_user('admin@pucit.edu.pk', 'Password@123', 'ADMIN', '', 'Admin');
select public.ensure_demo_user('coordinator@pucit.edu.pk', 'Password@123', 'Bilal Ahmed', '', 'Admin');
select public.ensure_demo_user('student@pucit.edu.pk', 'Password@123', 'Mudassir Ashraf', 'BSEF24M015', 'Student');
${teacherSql.join('\n')}

${cleanRows.join('\n')}

update public.classes c
set teacher_id = p.id
from public.profiles p
where lower(p.email) = lower(c.teacher_email);

insert into public.enrollments (class_id, student_id)
select c.id, p.id
from public.classes c
join public.profiles p on p.email = 'student@pucit.edu.pk'
where c.program = 'SE' and c.batch = 24 and (c.section = 'M' or c.section = 'B')
on conflict do nothing;

insert into public.announcements (class_id, author_id, title, body, pinned)
select c.id, c.teacher_id, 'Welcome to class', 'Stream, classwork, and grades live here.', true
from public.classes c
where c.invite_code like 'SE24M-MOBILE%'
  and not exists (select 1 from public.announcements a where a.class_id = c.id);

insert into public.assignments (class_id, title, details, due_at, allow_late)
select c.id, 'Lab 4: responsive page', 'Submit the Expo screen for this lab.', now() + interval '4 days', false
from public.classes c
where c.invite_code like 'SE24M-MOBILE%'
  and not exists (select 1 from public.assignments a where a.class_id = c.id);

insert into public.quizzes (class_id, title, due_at, prompt, option_a, option_b, option_c, option_d, correct_index)
select c.id, 'Quiz 1', now() + interval '6 days', 'Which file stores the Supabase client?', 'app/index.js', 'DB/lib/supabase.js', 'app.json', 'package.json', 1
from public.classes c
where c.invite_code like 'SE24M-MOBILE%'
  and not exists (select 1 from public.quizzes q where q.class_id = c.id);

insert into public.mark_columns (class_id, name, visible_to_students)
select c.id, 'Quiz 1', true
from public.classes c
where c.invite_code like 'SE24M-MOBILE%'
  and not exists (select 1 from public.mark_columns m where m.class_id = c.id);

insert into public.wiki_posts (author_id, title, body, status)
select p.id, 'How roll numbers join classes', 'A roll such as BSEF24M015 joins the matching Fall classes after login.', 'Approved'
from public.profiles p
where p.email = 'student@pucit.edu.pk'
  and not exists (select 1 from public.wiki_posts w where w.title = 'How roll numbers join classes');

insert into public.wiki_posts (author_id, title, body, status)
select p.id, 'Expo Go checklist', 'Install Expo Go, then scan the QR code from npx expo start.', 'Pending'
from public.profiles p
where p.email = 'student@pucit.edu.pk'
  and not exists (select 1 from public.wiki_posts w where w.title = 'Expo Go checklist');

insert into public.campus_notices (author_id, title, body)
select p.id, 'Fall 2026 classes are open', 'Sign in with your PUCIT account. Students are joined from the roll number.'
from public.profiles p
where p.email = 'admin@pucit.edu.pk'
  and not exists (select 1 from public.campus_notices n where n.title = 'Fall 2026 classes are open');
`;

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), out);
console.log(`teachers ${teachers.size} classes ${classes.length}`);
