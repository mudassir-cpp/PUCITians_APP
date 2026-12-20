# PUCIT Classroom

Campus community app for PUCIT. This repository is separate from the earlier PUCITians classroom LMS.

The stack is Expo, TypeScript, FastAPI, PostgreSQL, and Redis. Supabase, Firebase, and external object storage are not used.

## What works locally

- Onboarding, register, email verification, login, refresh, logout, and password reset
- Profiles, privacy, university verification requests
- Feed, posts, comments, likes, saves, polls, and photo posts
- Communities, with events and RSVP inside that tab
- Classroom classes joined from the student roll number, plus the SE timetable, class codes, stream, classwork, people, and private marks
- Direct and group messages
- Search, notifications, saved posts
- Lost and found, marketplace, and opportunities
- Local image upload storage

Architecture notes:

- `docs/product-architecture.md`
- `docs/design-system.md`
- `docs/technical-architecture.md`
- `docs/implementation-plan.md`
- `docs/implementation-status.md`

## Run locally

1. Start Postgres and Redis:

```bash
docker compose up -d postgres redis
```

2. Backend, from `backend`:

```bash
py -3.13 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m alembic upgrade head
.venv\Scripts\python -m scripts.seed
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

3. Mobile, from `mobile`:

```bash
npm install --legacy-peer-deps
npx expo start
```

`mobile/.env` points at `http://localhost:8000`. Android emulator needs `http://10.0.2.2:8000`.

## Demo accounts

Password for each account: `Password@123`

- `student@pucit.edu.pk`
- `ayesha.noor@pucit.edu.pk`
- `admin@pucit.edu.pk`
- `fatima.khan@pucit.edu.pk` (faculty)

New accounts must use an `@pucit.edu.pk` email. In development, the API returns the verification code because outbound email is not connected yet.

## Tests

```bash
cd backend
.venv\Scripts\python -m pytest
```

Tests use the `pucit_test` database so they do not erase the local demo data.
