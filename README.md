# PUCITians_APP

Academic hub mobile app for PUCIT. React Native, Expo Router, and Supabase.

The screens follow the campus website: login, classes, to-do, class stream, classwork, grades, chat, attendance, wiki, material, today, calendar, search, profile, and admin review.

## Setup

1. In the Supabase project, open SQL Editor.
2. Run `supabase/schema.sql`.
3. Run `supabase/seed.sql`.
4. In Authentication, turn off Confirm email so new signups can sign in. The MAD notes use this for class projects.
5. Copy `.env` if it is missing:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your-publishable-key
```

`.env` stays out of git.

## Run

```bash
npm install
npx expo start
```

## Demo accounts

Password for the seeded accounts: `Password@123`

- Admin: `admin@pucit.edu.pk`
- Student: `student@pucit.edu.pk` (`BSEF24M015`)
- Teacher: `mr.imran.munawar@pucit.edu.pk`

## Student

Mudassir Ashraf · BSEF24M015 · Morning
