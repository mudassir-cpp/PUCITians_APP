# Technical architecture

## Mobile

Expo SDK 58, Expo Router, TypeScript, Zustand, TanStack Query, StyleSheet, SecureStore.

```text
mobile/
  app/                 routes
  src/components/      shared UI
  src/services/api/    HTTP client
  src/services/uploads.ts
  src/services/websocket/chat.ts
  src/store/           auth and UI state
  src/theme/           tokens
```

Access and refresh tokens stay in SecureStore on device. The web preview keeps them in memory.

## Backend

FastAPI modular monolith, SQLAlchemy 2 async, Alembic, PostgreSQL, Redis.

```text
backend/app/
  core/
  modules/auth/
  modules/users/
  modules/campus/
  websocket/
```

API base path: `/api/v1`.

WebSocket: `/ws/v1/chat?token=&conversation_id=`.

## Authentication

1. Register with campus email and password.
2. Verify email.
3. Login returns a short-lived access token and a rotating refresh token.
4. Refresh rotates and revokes the previous refresh token.
5. Logout revokes the current refresh token.

Passwords are hashed with Argon2.

## Upload flow

1. Client asks `POST /api/v1/uploads/authorize` with type and size.
2. API creates a pending media asset.
3. Client uploads the file to `POST /api/v1/uploads/{asset_id}`.
4. API checks the file signature, resizes the image, and stores it under the media root.
5. Public files are served from `/media/{filename}` locally, and from `media.pucit.app` in production.

Client filenames and MIME types are not trusted. The stored name is derived from the asset id.

## WebSocket events

Client to server:

- `{ "type": "typing" }`

Server to client:

- `{ "type": "typing", "user_id", "name" }`
- `{ "type": "message", "conversation_id", "message" }`

Messages are created over REST. The socket delivers the confirmed message. The current process broadcasts locally and publishes to Redis. A full multi-worker subscriber is still required before production.

## Local services

Docker Compose runs PostgreSQL and Redis. The API and Expo app run on the host during development.

Production target:

- `pucit.app` landing page
- `api.pucit.app` FastAPI
- `media.pucit.app` media files
- `admin.pucit.app` administration

PostgreSQL and Redis stay on a private network. Media stays on the VPS filesystem.
