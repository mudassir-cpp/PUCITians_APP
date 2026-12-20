# Product architecture

PUCIT Classroom is a campus community app for Punjab University College of Information Technology. It is a social campus product. It is not primarily an LMS.

Official domain: `pucit.app`.

## Pillars

1. Community
2. Communication
3. Campus life
4. Knowledge sharing
5. Opportunities
6. Student identity

## Roles

| Role | Purpose |
|---|---|
| Student | Default campus member |
| Faculty | Academic member with the same campus surfaces |
| Community owner | Creates and administers a community |
| Community moderator | Moderates one community |
| Event organizer | Publishes and manages an event |
| University administrator | Verifies students and handles campus reports |
| Platform administrator | Operates the service |

The mobile app does not grant these permissions. The API checks them on every protected action.

## Navigation

Five tabs, each able to push its own stack:

- Home: feed, post details, comments, create post, search, notifications, saved posts
- Communities: discover, mine, details, members, create, and events with RSVP
- Classroom: classes joined from the roll number, class code, stream, classwork, and people
- Chats: conversation list, direct chat, group chat
- Profile: own profile, other profiles, edit, verification, settings

Lost and found, marketplace, and opportunities open from Profile.

## Permission matrix

| Action | Student | Community owner | University admin |
|---|---|---|---|
| Read campus feed | Yes | Yes | Yes |
| Create a student post | Yes | Yes | Yes |
| Publish an official announcement | No | No | Yes |
| Create a community | Yes, limited | Yes | Yes |
| Approve private membership | No | Yes | Yes |
| RSVP to an event | Yes | Yes | Yes |
| Suspend an account | No | No | Yes |
| See another student's roll number | No, unless shared | No, unless shared | Yes |

## Core journeys

1. A new student registers with an `@pucit.edu.pk` email, verifies the email, and submits academic details.
2. The student opens Home, reads the feed, and joins a community.
3. The student posts a question, attaches a photo, and replies in comments.
4. The student RSVPs to an event and messages a classmate.
5. An administrator reviews verification and reports.

## Screen inventory

Splash, onboarding, welcome, login, registration, email verification, university verification, home, create post, post details, comments, community discovery, community details, create community, members, events, event details, create event, chats, direct messages, group chat, notifications, search, profile, edit profile, settings, privacy, saved, lost and found, marketplace, opportunities, and reporting.

Supporting states: loading, empty, error, offline, permission denied, unverified account, and suspended account.
