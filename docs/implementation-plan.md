# Implementation plan

Work proceeds in small verified slices. A screen alone does not complete a feature.

## Done locally

1. Foundation: Expo app, FastAPI, PostgreSQL, Redis, tokens, CI notes.
2. Identity: register, verify, login, refresh, logout, profile, privacy.
3. Campus slice: feed, posts, comments, communities, events, messages, search, notifications, saved items, lost and found, marketplace, opportunities.
4. Photo upload from the create-post screen.
5. Chat screen keeps a WebSocket open and can start a group.

## Next slices

### Feed completeness

- Objective: edit and share posts, reply to comments, and page comments.
- Files: `mobile/app/posts/[id].tsx`, `backend/app/modules/campus/service.py`
- Acceptance: a reply is stored under its parent and the feed still paginates.
- Tests: comment reply authorization.

### Community administration

- Objective: approve join requests and manage community roles.
- Files: community routes and community detail screen.
- Acceptance: a private request stays pending until an owner approves it.
- Tests: non-owner approval returns 403.

### Event management

- Objective: edit, cancel, and review participants.
- Files: event routes and event detail screen.
- Acceptance: only the organizer can cancel an event.
- Tests: guest cancel returns 403.

### Messaging completeness

- Objective: attachments, read receipts, and Redis fan-out across workers.
- Files: `backend/app/websocket/chat.py`, chat screen.
- Acceptance: a second API worker receives a message published by the first.
- Tests: unauthorized socket is closed.

### Administration

- Objective: a separate web dashboard for verification, reports, and metrics.
- Files: new `admin/` app.
- Acceptance: a student token cannot open admin report routes.
- Tests: admin authorization.

### Production

- Objective: email, push, ARQ workers, backups, VPS deploy, store builds.
- Acceptance: verification email is sent, media survives container restart, and restore is tested.
- This slice is not complete until those checks pass.

## Release rule

Do not mark the product production-ready while email, push, admin dashboard, backups, or store release are unfinished.
