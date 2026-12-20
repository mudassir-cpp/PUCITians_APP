# Design system

The mobile UI uses React Native `StyleSheet` and centralized tokens. It does not use NativeWind, Tailwind, or styled-components.

## Color

Primary brand color is `#1746A2` in light mode and `#78A6FF` in dark mode.

Tokens live in `mobile/src/theme/colors.ts`:

- `primary`, `primaryLight`, `primarySoft`
- `background`, `surface`, `surfaceSecondary`
- `textPrimary`, `textSecondary`, `textMuted`
- `border`
- `success`, `warning`, `danger`, `onPrimary`

Appearance can follow the system, or stay light or dark.

## Typography

Inter.

| Role | Size |
|---|---|
| Display | 30–34 |
| Heading 1 | 24 |
| Heading 2 | 20 |
| Heading 3 | 18 |
| Body | 15–16 |
| Body small | 13–14 |
| Caption | 11–12 |
| Button | 14–16 |

## Spacing and radius

Spacing uses a 4-point scale: 4, 8, 12, 16, 20, 24, 32, 40.

Radius tokens: 8, 12, 16, 20, and full.

## Components

Present: `AppText`, `AppButton`, `AppInput`, `AppHeader`, `AppAvatar`, `AppIconButton`, `AppLoading`, `AppEmptyState`, `AppErrorState`, `AppSegment`, `AppSheet`, `ListRow`, `FeedComposer`, `FeedFilters`, `StoryRail`, `StoryViewer`, `PostCard`, `MediaCarousel`, `PhotoTray`, `CommentThread`, `CommunityCard`, `EventCard`, `ClassBanner`, `ClassCard`, `StreamPost`, `AssignmentCard`, `MaterialCard`, `PersonRow`, `Timetable`, `MarkSheet`, `ConversationRow`, `MessageBubble`, `ChatComposer`, and `EmojiBar`.

Poll results stay inside `PostCard`. Loading uses `AppLoading`.

## Interaction

- Touch targets are at least 44 points.
- Selected filters use the primary fill and an accessibility selected state.
- Loading, empty, and error states are part of the screen, not an afterthought.
- The product does not claim end-to-end encryption.
