# PUCIT Classroom implementation status

This note records what is running locally and what the product specification still requires.

## Running now

- Identity: register, email verification, login, refresh, logout, password reset, suspension checks.
- Profiles, university verification submission, privacy settings, follow, block, and report.
- Home feed with filters, cursor pagination, likes, saves, hide, delete, comments, polls, and photo posts.
- Communities with search, joined groups, discover, join, leave, members, and about. Events and RSVP live in the Communities tab.
- Classroom classes. A saved roll number joins matching classes. Students can also join with a class code. Faculty can create a class and post stream and classwork. Class people lists do not include roll numbers. The SE morning timetable is loaded from the department sheet. Web Technologies marks are visible to the student who owns them, and the full sheet is visible to the class teacher.
- Direct and group messages. The chat screen keeps an authenticated WebSocket open and reconnects.
- Notifications, search, saved posts, lost and found, marketplace listings, and opportunities.
- Image upload authorization, signature checks, local media storage, and mobile photo picking.
- Admin report, suspend, restore, and verification approval APIs.

## Not production-complete

- No VPS deployment, Android release, or iOS release.
- No outbound email or push delivery. Development still returns verification codes from the API.
- No ARQ worker process. Image resizing currently happens in the upload request.
- No separate admin website, PostHog, or Sentry.
- Comment replies, message attachments, and read receipts are not finished in the mobile UI.
- Community approval queues and event editing are not finished in the mobile UI.
- Redis chat fan-out is published, but a multi-worker subscriber is not the complete production path.

Do not treat this build as a store release.
