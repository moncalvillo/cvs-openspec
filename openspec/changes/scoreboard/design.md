## Context

Scoreboard is the core feature that ties together identity, rooms, and invites. Members join rooms (already implemented in invites change) and need to see/edit scores. The app supports two modes: individual (members have scores) and teams (teams have scores, members belong to teams). Supabase Postgres with RLS for backend.

## Goals / Non-Goals

**Goals:**

- Create members and teams data models
- Display scoreboards sorted by score (descending)
- Enable fast score editing with +/- buttons
- Enforce room score edit policy
- Support both individual and team modes
- Persist scores indefinitely
- (Optional) Real-time score sync across devices

**Non-Goals:**

- Score history or audit log (MVP limitation)
- Undo/redo functionality
- Score limits or boundaries
- Complex team structures (hierarchies, sub-teams)
- Game rule enforcement

## Decisions

### Decision 1: Members table schema

**Choice**: Table `members` with columns: id (uuid PK), room_id (uuid FK), device_id (uuid FK), display_name (text nullable), score (integer default 0), joined_at (timestamp).

**Rationale**: Simple schema covers individual mode completely. Display name nullable allows fast join (defer name selection). Integer score supports positive and negative values without precision issues.

**Alternatives considered**:

- Decimal score: Unnecessary precision for MVP use case
- Separate user profiles table: Over-engineering, display name is room-scoped
- Store score as string: Type safety issues, harder to sort/compute

### Decision 2: Teams mode with separate tables

**Choice**: Tables `teams` (id, room_id, name, score) and `team_members` (id, team_id, member_id) for many-to-many relationship.

**Rationale**: Clean separation of individual vs team data. Team members can have display names independent of team. Supports future features like member roles within teams.

**Alternatives considered**:

- Single table with team_id nullable: Mixes concerns, harder to query
- Polymorphic scores: Over-complicated, two simple tables clearer
- No member tracking in teams mode: Loses ability to show "who's on team X"

### Decision 3: Score editing via delta operations

**Choice**: PATCH /api/rooms/:roomId/members/:memberId/score with body `{"delta": +1}`. Backend computes new_score = current_score + delta.

**Rationale**: Delta operations (vs absolute SET operations) enable optimistic UI updates and handle concurrent edits gracefully. Client doesn't need to know current value before editing.

**Alternatives considered**:

- Absolute score updates: Requires read-before-write, race conditions
- Separate increment/decrement endpoints: More endpoints, less flexible
- Delta approach balances simplicity and correctness

### Decision 4: Enforce scoreEditPolicy at API layer

**Choice**: API validates policy on each PATCH request. If policy="own", verify authenticated deviceId owns the target member. If policy="any", allow any member.

**Rationale**: Security enforced server-side, not client-side. Simple boolean check fast to execute. RLS policies provide defense-in-depth.

**Alternatives considered**:

- Client-side enforcement only: Insecure, easy to bypass
- RLS policies only: Less flexible, harder to debug
- Hybrid approach (selected) is most robust

### Decision 5: Real-time sync using Supabase Realtime (optional)

**Choice**: Use Supabase Realtime subscriptions to broadcast score changes. Fallback to polling if Realtime unavailable.

**Rationale**: Real-time creates engaging UX (see updates instantly). Supabase Realtime is built-in, low complexity. Polling fallback ensures app works if Realtime disabled.

**Alternatives considered**:

- WebSockets with custom server: More control but much more complexity
- Polling only: Simpler but higher latency and server load
- Realtime-first with fallback (selected) balances UX and reliability

### Decision 6: Atomic score updates with PostgreSQL transactions

**Choice**: Wrap score PATCH in transaction: `BEGIN; SELECT score FOR UPDATE; UPDATE score = score + delta; COMMIT;`.

**Rationale**: FOR UPDATE lock prevents concurrent edits from clobbering each other. Transaction ensures atomicity.

**Alternatives considered**:

- No locking: Lost updates, race conditions
- Optimistic locking with version column: More complex, similar result
- Pessimistic locking (selected) is simpler for MVP

## Risks / Trade-offs

**[Risk]** Concurrent score edits create lock contention → **Mitigation**: PostgreSQL handles this well at MVP scale, monitor query times post-launch

**[Risk]** Real-time subscriptions fail or have latency → **Mitigation**: Polling fallback, refresh button as escape hatch

**[Risk]** No score history makes debugging disputes harder → **Mitigation**: Accept for MVP, add audit log post-MVP if needed

**[Trade-off]** Simplicity vs features: No undo, history, or limits trades richness for fast MVP delivery

**[Trade-off]** Real-time complexity: Adds moving parts but creates much better UX

## Migration Plan

**Deployment:**

1. Deploy database migrations: Create `members`, `teams`, `team_members` tables with indexes and RLS
2. Deploy API endpoints: GET/PATCH scoreboard, members, teams
3. Deploy mobile app: Scoreboard UI, +/- buttons, real-time subscription logic
4. Enable Supabase Realtime for affected tables
5. Test real-time updates across multiple devices

**RLS policies:**

- Members: SELECT (room member), UPDATE (own member or policy=any)
- Teams: SELECT (room member), INSERT/UPDATE (room member)
- Team members: SELECT (room member), INSERT/DELETE (room member)

**Rollback:**

- If migrations fail: Revert migrations, no data loss
- If API issues: Revert API, members table remains but unused
- If real-time issues: Disable Realtime, fallback to polling

## Open Questions

- Should we add score change notifications (push notifications)? (Deferred to post-MVP)
- Implement undo/redo with local action history? (Low priority for MVP, revisit based on user feedback)
