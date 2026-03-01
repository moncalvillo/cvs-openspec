# scoreboard

## Status

`proposed`

## Context

The app's core is to maintain and update persistent scores within each room. Users must be able to see the scoreboard in real-time and edit scores quickly.

## Decision

Implement the Scoreboard model with the following characteristics:

### Data Model

#### Members (individual mode)

- **memberId**: unique UUID
- **roomId**: FK to rooms
- **deviceId**: FK to devices
- **displayName**: name displayed in this room (editable)
- **score**: current numeric value
- **joinedAt**: join timestamp

#### Teams (teams mode)

- **teamId**: unique UUID
- **roomId**: FK to rooms
- **name**: team name
- **score**: team numeric value

#### TeamMembers (many-to-many relationship in teams mode)

- **teamMemberId**: UUID
- **teamId**: FK to teams
- **memberId**: FK to members

### Score Operations

#### View scoreboard

- **GET /api/rooms/:roomId/scoreboard**: returns list ordered by score
  - Individual mode: list of members with their scores
  - Teams mode: list of teams with their scores

#### Edit scores

- **PATCH /api/rooms/:roomId/members/:memberId/score**
  - Body: `{ "delta": +1 | -1 | n }`
  - Validates room's scoreEditPolicy
  - Updates score atomically
  - Returns new score

- **PATCH /api/rooms/:roomId/teams/:teamId/score** (teams mode)
  - Similar to members but for teams

#### Edit display name

- **PATCH /api/rooms/:roomId/members/:memberId**
  - Body: `{ "displayName": "new name" }`

### Real-time sync (optional for MVP)

- Supabase Realtime subscriptions to update scoreboard live
- Alternative: polling every N seconds

## Consequences

### Positive

- Fast UX with +/- buttons to increment scores
- Guaranteed persistence in Postgres
- Support for both modes (individual/teams)
- Real-time creates collaborative experience

### Negative

- No change history (intentional MVP limitation)
- No undo/redo (can be added later)
- Potential conflict if multiple users edit simultaneously

### Neutral

- Audit history can be added in the future
- Game rules not enforced by the app

## Implementation notes

- Use transactions for score updates (avoid race conditions)
- UI: large +/- buttons for quick editing
- Display scoreboard sorted by score descending
- Visual indicator when there are updates from other members
- Local cache for instant UX, sync in background
- Supabase table: `members`, `teams`, `team_members` with RLS
