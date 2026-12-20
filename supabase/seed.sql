-- Demo users and Fall 2026 classes. Run after schema.sql.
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
select public.ensure_demo_user('ms.sabaa.inaam@pucit.edu.pk', 'Password@123', 'Ms. Sabaa Inaam', '', 'Teacher');
select public.ensure_demo_user('mr.shahzad.akram@pucit.edu.pk', 'Password@123', 'Mr. Shahzad Akram', '', 'Teacher');
select public.ensure_demo_user('dr.komal.hassan@pucit.edu.pk', 'Password@123', 'Dr. Komal Hassan', '', 'Teacher');
select public.ensure_demo_user('dr.ahmed.hassan@pucit.edu.pk', 'Password@123', 'Dr. Ahmed Hassan', '', 'Teacher');
select public.ensure_demo_user('dr.nazar.khan@pucit.edu.pk', 'Password@123', 'Dr. Nazar Khan', '', 'Teacher');
select public.ensure_demo_user('mr.muhammad.asif@pucit.edu.pk', 'Password@123', 'Mr. Muhammad Asif', '', 'Teacher');
select public.ensure_demo_user('ms.nasteen.fatima@pucit.edu.pk', 'Password@123', 'Ms. Nasteen Fatima', '', 'Teacher');
select public.ensure_demo_user('ms.khadija.maryam@pucit.edu.pk', 'Password@123', 'Ms. Khadija Maryam', '', 'Teacher');
select public.ensure_demo_user('mr.abdul.mateen@pucit.edu.pk', 'Password@123', 'Mr. Abdul Mateen', '', 'Teacher');
select public.ensure_demo_user('dr.irfana.bibi@pucit.edu.pk', 'Password@123', 'Dr. Irfana Bibi', '', 'Teacher');
select public.ensure_demo_user('mr.afzal.mahmood@pucit.edu.pk', 'Password@123', 'Mr. Afzal Mahmood', '', 'Teacher');
select public.ensure_demo_user('dr.javed.majeed@pucit.edu.pk', 'Password@123', 'Dr. Javed Majeed', '', 'Teacher');
select public.ensure_demo_user('ms.zubaida.waheed@pucit.edu.pk', 'Password@123', 'Ms. Zubaida Waheed', '', 'Teacher');
select public.ensure_demo_user('ms.khadija@pucit.edu.pk', 'Password@123', 'Ms. Khadija', '', 'Teacher');
select public.ensure_demo_user('dr.aftab.akram@pucit.edu.pk', 'Password@123', 'Dr. Aftab Akram', '', 'Teacher');
select public.ensure_demo_user('mr.ehtisham.badar@pucit.edu.pk', 'Password@123', 'Mr. Ehtisham Badar', '', 'Teacher');
select public.ensure_demo_user('dr.saadia.shahzad@pucit.edu.pk', 'Password@123', 'Dr. Saadia Shahzad', '', 'Teacher');
select public.ensure_demo_user('dr.ahmed.hassan.butt@pucit.edu.pk', 'Password@123', 'Dr. Ahmed Hassan Butt', '', 'Teacher');
select public.ensure_demo_user('mr.hafiz.hussain@pucit.edu.pk', 'Password@123', 'Mr. Hafiz Hussain', '', 'Teacher');
select public.ensure_demo_user('ms.ammara.kanwal@pucit.edu.pk', 'Password@123', 'Ms. Ammara Kanwal', '', 'Teacher');
select public.ensure_demo_user('dr.tayyaba.tariq@pucit.edu.pk', 'Password@123', 'Dr. Tayyaba Tariq', '', 'Teacher');
select public.ensure_demo_user('dr.noman.shafi@pucit.edu.pk', 'Password@123', 'Dr. Noman Shafi', '', 'Teacher');
select public.ensure_demo_user('ms.nastaeen.fatima@pucit.edu.pk', 'Password@123', 'Ms. Nastaeen Fatima', '', 'Teacher');
select public.ensure_demo_user('dr.zobia.sohail@pucit.edu.pk', 'Password@123', 'Dr. Zobia Sohail', '', 'Teacher');
select public.ensure_demo_user('dr.sanam.ahmed@pucit.edu.pk', 'Password@123', 'Dr. Sanam Ahmed', '', 'Teacher');
select public.ensure_demo_user('mr.shoaib.akram@pucit.edu.pk', 'Password@123', 'Mr. Shoaib Akram', '', 'Teacher');
select public.ensure_demo_user('mr.humayun.adil.hameed@pucit.edu.pk', 'Password@123', 'Mr. Humayun Adil Hameed', '', 'Teacher');
select public.ensure_demo_user('dr.abdul.khaliq@pucit.edu.pk', 'Password@123', 'Dr. Abdul Khaliq', '', 'Teacher');
select public.ensure_demo_user('mr.abdullah@pucit.edu.pk', 'Password@123', 'Mr. Abdullah', '', 'Teacher');
select public.ensure_demo_user('mr.khawar.riaz@pucit.edu.pk', 'Password@123', 'Mr. Khawar Riaz', '', 'Teacher');
select public.ensure_demo_user('mr.fareed.ul.hassan.baig@pucit.edu.pk', 'Password@123', 'Mr. Fareed ul Hassan Baig', '', 'Teacher');
select public.ensure_demo_user('dr.madiha.khalid@pucit.edu.pk', 'Password@123', 'Dr. Madiha Khalid', '', 'Teacher');
select public.ensure_demo_user('ms.amna.munir@pucit.edu.pk', 'Password@123', 'Ms. Amna Munir', '', 'Teacher');
select public.ensure_demo_user('dr.ehtesham.ul.haq.dar@pucit.edu.pk', 'Password@123', 'Dr. Ehtesham ul Haq Dar', '', 'Teacher');
select public.ensure_demo_user('dr.natalia.chaudhary@pucit.edu.pk', 'Password@123', 'Dr. Natalia Chaudhary', '', 'Teacher');
select public.ensure_demo_user('dr.zia.afzal@pucit.edu.pk', 'Password@123', 'Dr. Zia Afzal', '', 'Teacher');
select public.ensure_demo_user('dr.mufassara.naz@pucit.edu.pk', 'Password@123', 'Dr. Mufassara Naz', '', 'Teacher');
select public.ensure_demo_user('mr.muhammad.shehryar.raza@pucit.edu.pk', 'Password@123', 'Mr. Muhammad Shehryar Raza', '', 'Teacher');
select public.ensure_demo_user('ms.ayesha.mushtaq@pucit.edu.pk', 'Password@123', 'Ms. Ayesha Mushtaq', '', 'Teacher');
select public.ensure_demo_user('mr.imran.munawar@pucit.edu.pk', 'Password@123', 'Mr. Imran Munawar', '', 'Teacher');
select public.ensure_demo_user('mr.muhammad.zia.afzal@pucit.edu.pk', 'Password@123', 'Mr. Muhammad Zia Afzal', '', 'Teacher');
select public.ensure_demo_user('dr.shuja.ur.rehman.baig@pucit.edu.pk', 'Password@123', 'Dr. Shuja ur Rehman Baig', '', 'Teacher');
select public.ensure_demo_user('dr.asif.sohail@pucit.edu.pk', 'Password@123', 'Dr. Asif Sohail', '', 'Teacher');
select public.ensure_demo_user('ms.shazia.rehman@pucit.edu.pk', 'Password@123', 'Ms. Shazia Rehman', '', 'Teacher');
select public.ensure_demo_user('dr.muhammad.tashfeen.aslam@pucit.edu.pk', 'Password@123', 'Dr. Muhammad Tashfeen Aslam', '', 'Teacher');
select public.ensure_demo_user('ms.madiha.waheed@pucit.edu.pk', 'Password@123', 'Ms. Madiha Waheed', '', 'Teacher');
select public.ensure_demo_user('prof.dr.syed.waqar.ul.qounain.jaffry@pucit.edu.pk', 'Password@123', 'Prof. Dr. Syed Waqar ul Qounain Jaffry', '', 'Teacher');
select public.ensure_demo_user('hafiz.anzar.ahmed@pucit.edu.pk', 'Password@123', 'Hafiz Anzar Ahmed', '', 'Teacher');
select public.ensure_demo_user('ms.nadia.raees@pucit.edu.pk', 'Password@123', 'Ms. Nadia Raees', '', 'Teacher');
select public.ensure_demo_user('syeda.marryam.rizwan@pucit.edu.pk', 'Password@123', 'Syeda Marryam Rizwan', '', 'Teacher');
select public.ensure_demo_user('mr.amir.rasheed@pucit.edu.pk', 'Password@123', 'Mr. Amir Rasheed', '', 'Teacher');
select public.ensure_demo_user('dr.muhammad.adeel.nisar@pucit.edu.pk', 'Password@123', 'Dr. Muhammad Adeel Nisar', '', 'Teacher');
select public.ensure_demo_user('muhammad.hamza.ihtisham@pucit.edu.pk', 'Password@123', 'Muhammad Hamza Ihtisham', '', 'Teacher');
select public.ensure_demo_user('mr.irfan.farooq@pucit.edu.pk', 'Password@123', 'Mr. Irfan Farooq', '', 'Teacher');
select public.ensure_demo_user('mr.harris.imran@pucit.edu.pk', 'Password@123', 'Mr. Harris Imran', '', 'Teacher');
select public.ensure_demo_user('dr.ayesha.saadia@pucit.edu.pk', 'Password@123', 'Dr. Ayesha Saadia', '', 'Teacher');
select public.ensure_demo_user('mr.muhammad.ahmad.ghazali@pucit.edu.pk', 'Password@123', 'Mr. Muhammad Ahmad Ghazali', '', 'Teacher');
select public.ensure_demo_user('hafiz.anzar@pucit.edu.pk', 'Password@123', 'Hafiz Anzar', '', 'Teacher');
select public.ensure_demo_user('ms.azka.saddiqa@pucit.edu.pk', 'Password@123', 'Ms. Azka Saddiqa', '', 'Teacher');
select public.ensure_demo_user('dr.waqas.ali.haider@pucit.edu.pk', 'Password@123', 'Dr. Waqas Ali Haider', '', 'Teacher');
select public.ensure_demo_user('dr.muhammad.farooq@pucit.edu.pk', 'Password@123', 'Dr. Muhammad Farooq', '', 'Teacher');
select public.ensure_demo_user('dr.zara.nasar@pucit.edu.pk', 'Password@123', 'Dr. Zara Nasar', '', 'Teacher');
select public.ensure_demo_user('syed.rizwan.ali@pucit.edu.pk', 'Password@123', 'Syed Rizwan Ali', '', 'Teacher');
select public.ensure_demo_user('mr.kashif.murtaza@pucit.edu.pk', 'Password@123', 'Mr. Kashif Murtaza', '', 'Teacher');
select public.ensure_demo_user('dr.nadeem.akhtar@pucit.edu.pk', 'Password@123', 'Dr. Nadeem Akhtar', '', 'Teacher');
select public.ensure_demo_user('syed.murtaza.hussain.kazmi@pucit.edu.pk', 'Password@123', 'Syed Murtaza Hussain Kazmi', '', 'Teacher');
select public.ensure_demo_user('mr.humayun.adil@pucit.edu.pk', 'Password@123', 'Mr. Humayun Adil', '', 'Teacher');

insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Computer Organization and Assembly Language', 'CS25M-COMPUTERORGANIZATIONANDASS', 'CS', 25, 'M', 'Ms. Sabaa Inaam', 'ms.sabaa.inaam@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-COMPUTERORGANIZATIONANDASS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Introduction to Management', 'CS25M-INTRODUCTIONTOMANAGEMENT', 'CS', 25, 'M', 'Mr. Shahzad Akram', 'mr.shahzad.akram@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-INTRODUCTIONTOMANAGEMENT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Calculus and Analytical Geometry', 'CS25M-CALCULUSANDANALYTICALGEOME', 'CS', 25, 'M', 'Dr. Komal Hassan', 'dr.komal.hassan@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-CALCULUSANDANALYTICALGEOME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems', 'CS25M-DATABASESYSTEMS', 'CS', 25, 'M', 'Dr. Ahmed Hassan', 'dr.ahmed.hassan@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-DATABASESYSTEMS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming', 'CS25M-OBJECTORIENTEDPROGRAMMING', 'CS', 25, 'M', 'Dr. Nazar Khan', 'dr.nazar.khan@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-OBJECTORIENTEDPROGRAMMING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems Lab', 'CS25M-DATABASESYSTEMSLAB', 'CS', 25, 'M', 'Dr. Ahmed Hassan', 'dr.ahmed.hassan@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-DATABASESYSTEMSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming Lab', 'CS25M-OBJECTORIENTEDPROGRAMMINGL', 'CS', 25, 'M', 'Dr. Nazar Khan', 'dr.nazar.khan@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-OBJECTORIENTEDPROGRAMMINGL');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation III', 'CS25M-QURANTRANSLATIONIII', 'CS', 25, 'M', 'Mr. Muhammad Asif', 'mr.muhammad.asif@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'CS25M-QURANTRANSLATIONIII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Application of ICT', 'CS26M-APPLICATIONOFICT', 'CS', 26, 'M', 'Ms. Nasteen Fatima', 'ms.nasteen.fatima@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-APPLICATIONOFICT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Functional English', 'CS26M-FUNCTIONALENGLISH', 'CS', 26, 'M', 'Ms. Khadija Maryam', 'ms.khadija.maryam@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-FUNCTIONALENGLISH');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Programming Fundamentals', 'CS26M-PROGRAMMINGFUNDAMENTALS', 'CS', 26, 'M', 'Mr. Abdul Mateen', 'mr.abdul.mateen@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-PROGRAMMINGFUNDAMENTALS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Discrete Structure', 'CS26M-DISCRETESTRUCTURE', 'CS', 26, 'M', 'Dr. Irfana Bibi', 'dr.irfana.bibi@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-DISCRETESTRUCTURE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Introduction to Economics', 'CS26M-INTRODUCTIONTOECONOMICS', 'CS', 26, 'M', 'Mr. Afzal Mahmood', 'mr.afzal.mahmood@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-INTRODUCTIONTOECONOMICS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Programming Fundamentals Lab', 'CS26M-PROGRAMMINGFUNDAMENTALSLAB', 'CS', 26, 'M', 'Mr. Abdul Mateen', 'mr.abdul.mateen@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-PROGRAMMINGFUNDAMENTALSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation I', 'CS26M-QURANTRANSLATIONI', 'CS', 26, 'M', 'Dr. Javed Majeed', 'dr.javed.majeed@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-QURANTRANSLATIONI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Pakistan Studies', 'CS26M-PAKISTANSTUDIES', 'CS', 26, 'M', 'Ms. Zubaida Waheed', 'ms.zubaida.waheed@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'CS26M-PAKISTANSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Application of ICT', 'CS26A-APPLICATIONOFICT', 'CS', 26, 'A', 'Ms. Nasteen Fatima', 'ms.nasteen.fatima@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-APPLICATIONOFICT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Functional English', 'CS26A-FUNCTIONALENGLISH', 'CS', 26, 'A', 'Ms. Khadija Maryam', 'ms.khadija.maryam@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-FUNCTIONALENGLISH');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Introduction to Economics', 'CS26A-INTRODUCTIONTOECONOMICS', 'CS', 26, 'A', 'Mr. Afzal Mahmood', 'mr.afzal.mahmood@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-INTRODUCTIONTOECONOMICS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Discrete Structure', 'CS26A-DISCRETESTRUCTURE', 'CS', 26, 'A', 'Dr. Irfana Bibi', 'dr.irfana.bibi@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-DISCRETESTRUCTURE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Programming Fundamentals', 'CS26A-PROGRAMMINGFUNDAMENTALS', 'CS', 26, 'A', 'Mr. Abdul Mateen', 'mr.abdul.mateen@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-PROGRAMMINGFUNDAMENTALS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Programming Fundamentals Lab', 'CS26A-PROGRAMMINGFUNDAMENTALSLAB', 'CS', 26, 'A', 'Mr. Abdul Mateen', 'mr.abdul.mateen@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-PROGRAMMINGFUNDAMENTALSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation I', 'CS26A-QURANTRANSLATIONI', 'CS', 26, 'A', 'Dr. Javed Majeed', 'dr.javed.majeed@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-QURANTRANSLATIONI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Pakistan Studies', 'CS26A-PAKISTANSTUDIES', 'CS', 26, 'A', 'Ms. Zubaida Waheed', 'ms.zubaida.waheed@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'CS26A-PAKISTANSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Technical and Business Writing', 'CS23M-TECHNICALANDBUSINESSWRITIN', 'CS', 23, 'M', 'Ms. Khadija', 'ms.khadija@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'CS23M-TECHNICALANDBUSINESSWRITIN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Entrepreneurship', 'CS23M-ENTREPRENEURSHIP', 'CS', 23, 'M', 'Mr. Shahzad Akram', 'mr.shahzad.akram@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'CS23M-ENTREPRENEURSHIP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Parallel and Distributed Computing', 'CS23M-PARALLELANDDISTRIBUTEDCOMP', 'CS', 23, 'M', 'Dr. Aftab Akram', 'dr.aftab.akram@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'CS23M-PARALLELANDDISTRIBUTEDCOMP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Game Design and Development', 'CS23M-GAMEDESIGNANDDEVELOPMENT', 'CS', 23, 'M', 'Mr. Ehtisham Badar', 'mr.ehtisham.badar@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'CS23M-GAMEDESIGNANDDEVELOPMENT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Computer Vision', 'CS23M-COMPUTERVISION', 'CS', 23, 'M', 'Dr. Saadia Shahzad', 'dr.saadia.shahzad@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'CS23M-COMPUTERVISION');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Professional Practices', 'CS23M-PROFESSIONALPRACTICES', 'CS', 23, 'M', 'Dr. Ahmed Hassan Butt', 'dr.ahmed.hassan.butt@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'CS23M-PROFESSIONALPRACTICES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation VII', 'CS23M-QURANTRANSLATIONVII', 'CS', 23, 'M', 'Mr. Hafiz Hussain', 'mr.hafiz.hussain@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'CS23M-QURANTRANSLATIONVII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Analysis of Algorithms', 'CS24M-ANALYSISOFALGORITHMS', 'CS', 24, 'M', 'Ms. Ammara Kanwal', 'ms.ammara.kanwal@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'CS24M-ANALYSISOFALGORITHMS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Artificial Intelligence', 'CS24M-ARTIFICIALINTELLIGENCE', 'CS', 24, 'M', 'Dr. Irfana Bibi', 'dr.irfana.bibi@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'CS24M-ARTIFICIALINTELLIGENCE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Human Computer Interaction', 'CS24M-HUMANCOMPUTERINTERACTION', 'CS', 24, 'M', 'Dr. Tayyaba Tariq', 'dr.tayyaba.tariq@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'CS24M-HUMANCOMPUTERINTERACTION');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Web Technologies', 'CS24M-WEBTECHNOLOGIES', 'CS', 24, 'M', 'Dr. Noman Shafi', 'dr.noman.shafi@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'CS24M-WEBTECHNOLOGIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Theory of Automata and Formal Languages', 'CS24M-THEORYOFAUTOMATAANDFORMALL', 'CS', 24, 'M', 'Ms. Nastaeen Fatima', 'ms.nastaeen.fatima@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'CS24M-THEORYOFAUTOMATAANDFORMALL');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Computer Architecture', 'CS24M-COMPUTERARCHITECTURE', 'CS', 24, 'M', 'Dr. Zobia Sohail', 'dr.zobia.sohail@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'CS24M-COMPUTERARCHITECTURE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation V', 'CS24M-QURANTRANSLATIONV', 'CS', 24, 'M', 'Mr. Hafiz Hussain', 'mr.hafiz.hussain@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'CS24M-QURANTRANSLATIONV');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of ICT', 'SE26M-APPLICATIONSOFICT', 'SE', 26, 'M', 'Dr. Sanam Ahmed', 'dr.sanam.ahmed@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-APPLICATIONSOFICT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applied Physics', 'SE26M-APPLIEDPHYSICS', 'SE', 26, 'M', 'Mr. Shoaib Akram', 'mr.shoaib.akram@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-APPLIEDPHYSICS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Functional English', 'SE26M-FUNCTIONALENGLISH', 'SE', 26, 'M', 'Mr. Humayun Adil Hameed', 'mr.humayun.adil.hameed@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-FUNCTIONALENGLISH');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design', 'SE26M-DIGITALLOGICDESIGN', 'SE', 26, 'M', 'Dr. Abdul Khaliq', 'dr.abdul.khaliq@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-DIGITALLOGICDESIGN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design Lab', 'SE26M-DIGITALLOGICDESIGNLAB', 'SE', 26, 'M', 'Dr. Abdul Khaliq', 'dr.abdul.khaliq@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-DIGITALLOGICDESIGNLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Ideology and Constitution of Pakistan', 'SE26M-IDEOLOGYANDCONSTITUTIONOFP', 'SE', 26, 'M', 'Mr. Abdullah', 'mr.abdullah@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-IDEOLOGYANDCONSTITUTIONOFP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Islamic Studies', 'SE26M-ISLAMICSTUDIES', 'SE', 26, 'M', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-ISLAMICSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Fehm-e-Quran I', 'SE26M-FEHMEQURANI', 'SE', 26, 'M', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE26M-FEHMEQURANI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applied Physics', 'SE26A-APPLIEDPHYSICS', 'SE', 26, 'A', 'Mr. Shoaib Akram', 'mr.shoaib.akram@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-APPLIEDPHYSICS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of ICT', 'SE26A-APPLICATIONSOFICT', 'SE', 26, 'A', 'Dr. Sanam Ahmed', 'dr.sanam.ahmed@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-APPLICATIONSOFICT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of ICT Lab', 'SE26A-APPLICATIONSOFICTLAB', 'SE', 26, 'A', 'Dr. Sanam Ahmed', 'dr.sanam.ahmed@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-APPLICATIONSOFICTLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Functional English', 'SE26A-FUNCTIONALENGLISH', 'SE', 26, 'A', 'Mr. Humayun Adil Hameed', 'mr.humayun.adil.hameed@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-FUNCTIONALENGLISH');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design', 'SE26A-DIGITALLOGICDESIGN', 'SE', 26, 'A', 'Dr. Abdul Khaliq', 'dr.abdul.khaliq@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-DIGITALLOGICDESIGN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design Lab', 'SE26A-DIGITALLOGICDESIGNLAB', 'SE', 26, 'A', 'Dr. Abdul Khaliq', 'dr.abdul.khaliq@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-DIGITALLOGICDESIGNLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Ideology and Constitution of Pakistan', 'SE26A-IDEOLOGYANDCONSTITUTIONOFP', 'SE', 26, 'A', 'Mr. Abdullah', 'mr.abdullah@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-IDEOLOGYANDCONSTITUTIONOFP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Islamic Studies', 'SE26A-ISLAMICSTUDIES', 'SE', 26, 'A', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-ISLAMICSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Fehm-e-Quran I', 'SE26A-FEHMEQURANI', 'SE', 26, 'A', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE26A-FEHMEQURANI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming', 'SE25M-OBJECTORIENTEDPROGRAMMING', 'SE', 25, 'M', 'Mr. Fareed ul Hassan Baig', 'mr.fareed.ul.hassan.baig@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-OBJECTORIENTEDPROGRAMMING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems', 'SE25M-DATABASESYSTEMS', 'SE', 25, 'M', 'Dr. Madiha Khalid', 'dr.madiha.khalid@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-DATABASESYSTEMS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Civics and Community Management', 'SE25M-CIVICSANDCOMMUNITYMANAGEME', 'SE', 25, 'M', 'Ms. Amna Munir', 'ms.amna.munir@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-CIVICSANDCOMMUNITYMANAGEME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Theory of Automata and Formal Languages', 'SE25M-THEORYOFAUTOMATAANDFORMALL', 'SE', 25, 'M', 'Dr. Ehtesham ul Haq Dar', 'dr.ehtesham.ul.haq.dar@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-THEORYOFAUTOMATAANDFORMALL');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Software Requirement Engineering', 'SE25M-SOFTWAREREQUIREMENTENGINEE', 'SE', 25, 'M', 'Dr. Natalia Chaudhary', 'dr.natalia.chaudhary@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-SOFTWAREREQUIREMENTENGINEE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Calculus and Analytical Geometry', 'SE25M-CALCULUSANDANALYTICALGEOME', 'SE', 25, 'M', 'Dr. Zia Afzal', 'dr.zia.afzal@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-CALCULUSANDANALYTICALGEOME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems Lab', 'SE25M-DATABASESYSTEMSLAB', 'SE', 25, 'M', 'Dr. Madiha Khalid', 'dr.madiha.khalid@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-DATABASESYSTEMSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming Lab', 'SE25M-OBJECTORIENTEDPROGRAMMINGL', 'SE', 25, 'M', 'Mr. Fareed ul Hassan Baig', 'mr.fareed.ul.hassan.baig@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-OBJECTORIENTEDPROGRAMMINGL');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Fehm-e-Quran III', 'SE25M-FEHMEQURANIII', 'SE', 25, 'M', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE25M-FEHMEQURANIII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Data Science', 'SE23A-DATASCIENCE', 'SE', 23, 'A', 'Dr. Mufassara Naz', 'dr.mufassara.naz@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE23A-DATASCIENCE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Technical and Business Writing', 'SE23A-TECHNICALANDBUSINESSWRITIN', 'SE', 23, 'A', 'Mr. Humayun Adil Hameed', 'mr.humayun.adil.hameed@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE23A-TECHNICALANDBUSINESSWRITIN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Business Process Engineering', 'SE23A-BUSINESSPROCESSENGINEERING', 'SE', 23, 'A', 'Dr. Sanam Ahmed', 'dr.sanam.ahmed@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE23A-BUSINESSPROCESSENGINEERING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Parallel and Distributed Computing', 'SE23A-PARALLELANDDISTRIBUTEDCOMP', 'SE', 23, 'A', 'Dr. Natalia Chaudhary', 'dr.natalia.chaudhary@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE23A-PARALLELANDDISTRIBUTEDCOMP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Information Security', 'SE23A-INFORMATIONSECURITY', 'SE', 23, 'A', 'Mr. Muhammad Shehryar Raza', 'mr.muhammad.shehryar.raza@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE23A-INFORMATIONSECURITY');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Pakistan Studies', 'SE23A-PAKISTANSTUDIES', 'SE', 23, 'A', 'Ms. Ayesha Mushtaq', 'ms.ayesha.mushtaq@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE23A-PAKISTANSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation VII', 'SE23A-QURANTRANSLATIONVII', 'SE', 23, 'A', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE23A-QURANTRANSLATIONVII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Technical and Business Writing', 'SE23M-TECHNICALANDBUSINESSWRITIN', 'SE', 23, 'M', 'Mr. Humayun Adil Hameed', 'mr.humayun.adil.hameed@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE23M-TECHNICALANDBUSINESSWRITIN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Data Science', 'SE23M-DATASCIENCE', 'SE', 23, 'M', 'Dr. Mufassara Naz', 'dr.mufassara.naz@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE23M-DATASCIENCE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Parallel and Distributed Computing', 'SE23M-PARALLELANDDISTRIBUTEDCOMP', 'SE', 23, 'M', 'Dr. Natalia Chaudhary', 'dr.natalia.chaudhary@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE23M-PARALLELANDDISTRIBUTEDCOMP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Business Process Engineering', 'SE23M-BUSINESSPROCESSENGINEERING', 'SE', 23, 'M', 'Dr. Sanam Ahmed', 'dr.sanam.ahmed@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE23M-BUSINESSPROCESSENGINEERING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Information Security', 'SE23M-INFORMATIONSECURITY', 'SE', 23, 'M', 'Mr. Muhammad Shehryar Raza', 'mr.muhammad.shehryar.raza@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE23M-INFORMATIONSECURITY');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Pakistan Studies', 'SE23M-PAKISTANSTUDIES', 'SE', 23, 'M', 'Ms. Ayesha Mushtaq', 'ms.ayesha.mushtaq@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE23M-PAKISTANSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation VII', 'SE23M-QURANTRANSLATIONVII', 'SE', 23, 'M', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE23M-QURANTRANSLATIONVII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Mobile Application Development', 'SE24M-MOBILEAPPLICATIONDEVELOPME', 'SE', 24, 'M', 'Mr. Imran Munawar', 'mr.imran.munawar@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE24M-MOBILEAPPLICATIONDEVELOPME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Software Design and Architecture', 'SE24M-SOFTWAREDESIGNANDARCHITECT', 'SE', 24, 'M', 'Dr. Natalia Chaudhary', 'dr.natalia.chaudhary@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE24M-SOFTWAREDESIGNANDARCHITECT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Calculus and Analytical Geometry', 'SE24M-CALCULUSANDANALYTICALGEOME', 'SE', 24, 'M', 'Mr. Muhammad Zia Afzal', 'mr.muhammad.zia.afzal@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE24M-CALCULUSANDANALYTICALGEOME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Information Security', 'SE24M-INFORMATIONSECURITY', 'SE', 24, 'M', 'Mr. Muhammad Shehryar Raza', 'mr.muhammad.shehryar.raza@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE24M-INFORMATIONSECURITY');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Web Technologies', 'SE24B-WEBTECHNOLOGIES', 'SE', 24, 'B', 'Dr. Shuja ur Rehman Baig', 'dr.shuja.ur.rehman.baig@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE24B-WEBTECHNOLOGIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Machine Learning', 'SE24M-MACHINELEARNING', 'SE', 24, 'M', 'Dr. Madiha Khalid', 'dr.madiha.khalid@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE24M-MACHINELEARNING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation V', 'SE24M-QURANTRANSLATIONV', 'SE', 24, 'M', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE24M-QURANTRANSLATIONV');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Calculus and Analytical Geometry', 'SE24A-CALCULUSANDANALYTICALGEOME', 'SE', 24, 'A', 'Mr. Muhammad Zia Afzal', 'mr.muhammad.zia.afzal@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'SE24A-CALCULUSANDANALYTICALGEOME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Mobile Application Development', 'SE24A-MOBILEAPPLICATIONDEVELOPME', 'SE', 24, 'A', 'Mr. Imran Munawar', 'mr.imran.munawar@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'SE24A-MOBILEAPPLICATIONDEVELOPME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Software Design and Architecture', 'SE24A-SOFTWAREDESIGNANDARCHITECT', 'SE', 24, 'A', 'Dr. Natalia Chaudhary', 'dr.natalia.chaudhary@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'SE24A-SOFTWAREDESIGNANDARCHITECT');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Information Security', 'SE24A-INFORMATIONSECURITY', 'SE', 24, 'A', 'Mr. Muhammad Shehryar Raza', 'mr.muhammad.shehryar.raza@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'SE24A-INFORMATIONSECURITY');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Machine Learning', 'SE24A-MACHINELEARNING', 'SE', 24, 'A', 'Dr. Madiha Khalid', 'dr.madiha.khalid@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'SE24A-MACHINELEARNING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation V', 'SE24A-QURANTRANSLATIONV', 'SE', 24, 'A', 'Mr. Khawar Riaz', 'mr.khawar.riaz@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'SE24A-QURANTRANSLATIONV');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design', 'IT26A-DIGITALLOGICDESIGN', 'IT', 26, 'A', 'Dr. Asif Sohail', 'dr.asif.sohail@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-DIGITALLOGICDESIGN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Functional English', 'IT26A-FUNCTIONALENGLISH', 'IT', 26, 'A', 'Ms. Shazia Rehman', 'ms.shazia.rehman@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-FUNCTIONALENGLISH');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applied Physics', 'IT26A-APPLIEDPHYSICS', 'IT', 26, 'A', 'Dr. Muhammad Tashfeen Aslam', 'dr.muhammad.tashfeen.aslam@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-APPLIEDPHYSICS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Math Deficiency I', 'IT26A-MATHDEFICIENCYI', 'IT', 26, 'A', 'Ms. Madiha Waheed', 'ms.madiha.waheed@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-MATHDEFICIENCYI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of Information and Communication Technologies', 'IT26A-APPLICATIONSOFINFORMATIONA', 'IT', 26, 'A', 'Prof. Dr. Syed Waqar ul Qounain Jaffry', 'prof.dr.syed.waqar.ul.qounain.jaffry@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-APPLICATIONSOFINFORMATIONA');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of Information and Communication Technologies Lab', 'IT26A-APPLICATIONSOFINFORMATION2', 'IT', 26, 'A', 'Hafiz Anzar Ahmed', 'hafiz.anzar.ahmed@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-APPLICATIONSOFINFORMATION2');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applied Physics Lab', 'IT26A-APPLIEDPHYSICSLAB', 'IT', 26, 'A', 'Dr. Muhammad Tashfeen Aslam', 'dr.muhammad.tashfeen.aslam@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-APPLIEDPHYSICSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Pakistan Studies', 'IT26A-PAKISTANSTUDIES', 'IT', 26, 'A', 'Ms. Zubaida Waheed', 'ms.zubaida.waheed@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-PAKISTANSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design Lab', 'IT26A-DIGITALLOGICDESIGNLAB', 'IT', 26, 'A', 'Ms. Nadia Raees', 'ms.nadia.raees@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-DIGITALLOGICDESIGNLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Fehm-e-Quran I', 'IT26A-FEHMEQURANI', 'IT', 26, 'A', 'Syeda Marryam Rizwan', 'syeda.marryam.rizwan@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'IT26A-FEHMEQURANI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Administration and Management', 'IT23M-DATABASEADMINISTRATIONANDM', 'IT', 23, 'M', 'Mr. Amir Rasheed', 'mr.amir.rasheed@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'IT23M-DATABASEADMINISTRATIONANDM');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of Machine Learning', 'IT23M-APPLICATIONSOFMACHINELEARN', 'IT', 23, 'M', 'Dr. Muhammad Adeel Nisar', 'dr.muhammad.adeel.nisar@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'IT23M-APPLICATIONSOFMACHINELEARN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'System and Network Administration', 'IT23M-SYSTEMANDNETWORKADMINISTRA', 'IT', 23, 'M', 'Muhammad Hamza Ihtisham', 'muhammad.hamza.ihtisham@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'IT23M-SYSTEMANDNETWORKADMINISTRA');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Cloud Computing', 'IT23M-CLOUDCOMPUTING', 'IT', 23, 'M', 'Mr. Irfan Farooq', 'mr.irfan.farooq@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'IT23M-CLOUDCOMPUTING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Entrepreneurship', 'IT23M-ENTREPRENEURSHIP', 'IT', 23, 'M', 'Mr. Harris Imran', 'mr.harris.imran@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'IT23M-ENTREPRENEURSHIP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation VII', 'IT23M-QURANTRANSLATIONVII', 'IT', 23, 'M', 'Dr. Ayesha Saadia', 'dr.ayesha.saadia@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'IT23M-QURANTRANSLATIONVII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Calculus and Analytical Geometry', 'IT25A-CALCULUSANDANALYTICALGEOME', 'IT', 25, 'A', 'Dr. Komal Hassan', 'dr.komal.hassan@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-CALCULUSANDANALYTICALGEOME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming', 'IT25A-OBJECTORIENTEDPROGRAMMING', 'IT', 25, 'A', 'Mr. Muhammad Ahmad Ghazali', 'mr.muhammad.ahmad.ghazali@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-OBJECTORIENTEDPROGRAMMING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Software Engineering', 'IT25A-SOFTWAREENGINEERING', 'IT', 25, 'A', 'Hafiz Anzar', 'hafiz.anzar@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-SOFTWAREENGINEERING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems', 'IT25A-DATABASESYSTEMS', 'IT', 25, 'A', 'Dr. Asif Sohail', 'dr.asif.sohail@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-DATABASESYSTEMS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Computer Organization and Assembly Language', 'IT25A-COMPUTERORGANIZATIONANDASS', 'IT', 25, 'A', 'Ms. Azka Saddiqa', 'ms.azka.saddiqa@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-COMPUTERORGANIZATIONANDASS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Computer Organization and Assembly Language Lab', 'IT25A-COMPUTERORGANIZATIONANDAS2', 'IT', 25, 'A', 'Ms. Azka Saddiqa', 'ms.azka.saddiqa@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-COMPUTERORGANIZATIONANDAS2');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems Lab', 'IT25A-DATABASESYSTEMSLAB', 'IT', 25, 'A', 'Dr. Asif Sohail', 'dr.asif.sohail@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-DATABASESYSTEMSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming Lab', 'IT25A-OBJECTORIENTEDPROGRAMMINGL', 'IT', 25, 'A', 'Mr. Muhammad Ahmad Ghazali', 'mr.muhammad.ahmad.ghazali@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-OBJECTORIENTEDPROGRAMMINGL');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation III', 'IT25A-QURANTRANSLATIONIII', 'IT', 25, 'A', 'Dr. Waqas Ali Haider', 'dr.waqas.ali.haider@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'IT25A-QURANTRANSLATIONIII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Professional Practices', 'IT24M-PROFESSIONALPRACTICES', 'IT', 24, 'M', 'Muhammad Hamza Ihtisham', 'muhammad.hamza.ihtisham@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'IT24M-PROFESSIONALPRACTICES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Artificial Intelligence', 'IT24M-ARTIFICIALINTELLIGENCE', 'IT', 24, 'M', 'Dr. Muhammad Farooq', 'dr.muhammad.farooq@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'IT24M-ARTIFICIALINTELLIGENCE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Analysis of Algorithms', 'IT24M-ANALYSISOFALGORITHMS', 'IT', 24, 'M', 'Dr. Zara Nasar', 'dr.zara.nasar@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'IT24M-ANALYSISOFALGORITHMS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Web Technologies', 'IT24M-WEBTECHNOLOGIES', 'IT', 24, 'M', 'Syed Rizwan Ali', 'syed.rizwan.ali@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'IT24M-WEBTECHNOLOGIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Linear Algebra', 'IT24M-LINEARALGEBRA', 'IT', 24, 'M', 'Mr. Kashif Murtaza', 'mr.kashif.murtaza@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'IT24M-LINEARALGEBRA');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Parallel and Distributed Computing', 'IT24M-PARALLELANDDISTRIBUTEDCOMP', 'IT', 24, 'M', 'Dr. Nadeem Akhtar', 'dr.nadeem.akhtar@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'IT24M-PARALLELANDDISTRIBUTEDCOMP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation V', 'IT24M-QURANTRANSLATIONV', 'IT', 24, 'M', 'Dr. Waqas Ali Haider', 'dr.waqas.ali.haider@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'IT24M-QURANTRANSLATIONV');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Artificial Intelligence', 'IT24A-ARTIFICIALINTELLIGENCE', 'IT', 24, 'A', 'Dr. Muhammad Farooq', 'dr.muhammad.farooq@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'IT24A-ARTIFICIALINTELLIGENCE');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Parallel and Distributed Computing', 'IT24A-PARALLELANDDISTRIBUTEDCOMP', 'IT', 24, 'A', 'Syed Murtaza Hussain Kazmi', 'syed.murtaza.hussain.kazmi@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'IT24A-PARALLELANDDISTRIBUTEDCOMP');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Analysis of Algorithms', 'IT24A-ANALYSISOFALGORITHMS', 'IT', 24, 'A', 'Dr. Zara Nasar', 'dr.zara.nasar@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'IT24A-ANALYSISOFALGORITHMS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Professional Practices', 'IT24A-PROFESSIONALPRACTICES', 'IT', 24, 'A', 'Muhammad Hamza Ihtisham', 'muhammad.hamza.ihtisham@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'IT24A-PROFESSIONALPRACTICES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Web Technologies', 'IT24A-WEBTECHNOLOGIES', 'IT', 24, 'A', 'Syed Rizwan Ali', 'syed.rizwan.ali@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'IT24A-WEBTECHNOLOGIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Linear Algebra', 'IT24A-LINEARALGEBRA', 'IT', 24, 'A', 'Mr. Kashif Murtaza', 'mr.kashif.murtaza@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'IT24A-LINEARALGEBRA');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation V', 'IT24A-QURANTRANSLATIONV', 'IT', 24, 'A', 'Dr. Waqas Ali Haider', 'dr.waqas.ali.haider@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'IT24A-QURANTRANSLATIONV');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Functional English', 'AI26M-FUNCTIONALENGLISH', 'AI', 26, 'M', 'Mr. Humayun Adil', 'mr.humayun.adil@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-FUNCTIONALENGLISH');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design', 'AI26M-DIGITALLOGICDESIGN', 'AI', 26, 'M', 'Dr. Zara Nasar', 'dr.zara.nasar@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-DIGITALLOGICDESIGN');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applied Physics', 'AI26M-APPLIEDPHYSICS', 'AI', 26, 'M', 'Ms. Nadia Raees', 'ms.nadia.raees@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-APPLIEDPHYSICS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Math Deficiency I', 'AI26M-MATHDEFICIENCYI', 'AI', 26, 'M', 'Ms. Madiha Waheed', 'ms.madiha.waheed@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-MATHDEFICIENCYI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of Information and Communication Technologies Lab', 'AI26M-APPLICATIONSOFINFORMATIONA', 'AI', 26, 'M', 'Hafiz Anzar Ahmed', 'hafiz.anzar.ahmed@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-APPLICATIONSOFINFORMATIONA');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applications of Information and Communication Technologies', 'AI26M-APPLICATIONSOFINFORMATION2', 'AI', 26, 'M', 'Prof. Dr. Syed Waqar ul Qounain Jaffry', 'prof.dr.syed.waqar.ul.qounain.jaffry@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-APPLICATIONSOFINFORMATION2');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Applied Physics Lab', 'AI26M-APPLIEDPHYSICSLAB', 'AI', 26, 'M', 'Ms. Nadia Raees', 'ms.nadia.raees@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-APPLIEDPHYSICSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Pakistan Studies', 'AI26M-PAKISTANSTUDIES', 'AI', 26, 'M', 'Ms. Zubaida Waheed', 'ms.zubaida.waheed@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-PAKISTANSTUDIES');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Digital Logic Design Lab', 'AI26M-DIGITALLOGICDESIGNLAB', 'AI', 26, 'M', 'Ms. Nadia Raees', 'ms.nadia.raees@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-DIGITALLOGICDESIGNLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Fehm-e-Quran I', 'AI26M-FEHMEQURANI', 'AI', 26, 'M', 'Syeda Marryam Rizwan', 'syeda.marryam.rizwan@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'AI26M-FEHMEQURANI');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Software Engineering', 'AI25M-SOFTWAREENGINEERING', 'AI', 25, 'M', 'Hafiz Anzar', 'hafiz.anzar@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-SOFTWAREENGINEERING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Calculus and Analytical Geometry', 'AI25M-CALCULUSANDANALYTICALGEOME', 'AI', 25, 'M', 'Dr. Komal Hassan', 'dr.komal.hassan@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-CALCULUSANDANALYTICALGEOME');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming', 'AI25M-OBJECTORIENTEDPROGRAMMING', 'AI', 25, 'M', 'Mr. Muhammad Ahmad Ghazali', 'mr.muhammad.ahmad.ghazali@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-OBJECTORIENTEDPROGRAMMING');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Computer Organization and Assembly Language', 'AI25M-COMPUTERORGANIZATIONANDASS', 'AI', 25, 'M', 'Ms. Azka Saddiqa', 'ms.azka.saddiqa@pucit.edu.pk', 6, '13:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-COMPUTERORGANIZATIONANDASS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems', 'AI25M-DATABASESYSTEMS', 'AI', 25, 'M', 'Dr. Asif Sohail', 'dr.asif.sohail@pucit.edu.pk', 1, '08:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-DATABASESYSTEMS');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Computer Organization and Assembly Language Lab', 'AI25M-COMPUTERORGANIZATIONANDAS2', 'AI', 25, 'M', 'Ms. Azka Saddiqa', 'ms.azka.saddiqa@pucit.edu.pk', 2, '09:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-COMPUTERORGANIZATIONANDAS2');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Quran Translation III', 'AI25M-QURANTRANSLATIONIII', 'AI', 25, 'M', 'Dr. Waqas Ali Haider', 'dr.waqas.ali.haider@pucit.edu.pk', 3, '10:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-QURANTRANSLATIONIII');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Database Systems Lab', 'AI25M-DATABASESYSTEMSLAB', 'AI', 25, 'M', 'Dr. Asif Sohail', 'dr.asif.sohail@pucit.edu.pk', 4, '11:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-DATABASESYSTEMSLAB');
insert into public.classes (title, invite_code, program, batch, section, teacher_name, teacher_email, meet_day, meet_time)
select 'Object Oriented Programming Lab', 'AI25M-OBJECTORIENTEDPROGRAMMINGL', 'AI', 25, 'M', 'Mr. Muhammad Ahmad Ghazali', 'mr.muhammad.ahmad.ghazali@pucit.edu.pk', 5, '12:30'
where not exists (select 1 from public.classes where invite_code = 'AI25M-OBJECTORIENTEDPROGRAMMINGL');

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
