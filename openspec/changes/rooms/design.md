## Context

Rooms are the central data model of the application - they contain scoreboards, members, and configuration. This change establishes the foundation for all collaborative features. Device identity system already exists. Backend uses Supabase Postgres with RLS.

## Goals / Non-Goals

**Goals:**

- Create persistent room data model with flexible configuration
- Generate unique shareable invite codes automatically
- Support room creation, retrieval, and updates via REST API
- Enable both individual and team scoring modes
- Enforce creator permissions for room configuration changes

**Non-Goals:**

- Room deletion (deferred - rooms persist indefinitely in MVP)
- Room search/discovery (rooms are invite-only)
- Admin roles beyond creator (MVP limitation)
- Invite code rotation or expiration
- Room templates or presets

## Decisions

### Decision 1: Rooms table schema

**Choice**: Single `rooms` table with columns: id (uuid PK), name (text), creator_device_id (uuid FK), max_members (int), mode (enum: individual/teams), score_edit_policy (enum: own/any), created_at (timestamp), invite_code (text unique).

**Rationale**: Denormalized design keeps queries simple. Mode and edit policy as enums prevent invalid states. Invite code stored directly in table for fast lookups.

**Alternatives considered**:

- Separate configuration table: Over-engineering for MVP
- JSON column for settings: Less type-safe, harder to query
- Mode as boolean: Less extensible (what if we add more modes?)

### Decision 2: Invite code generation using base58

**Choice**: Generate random bytes, encode as base58, exclude confusing characters (0, O, I, l, 1), 6-8 characters, retry on collision.

**Rationale**: Base58 is URL-safe, readable, and has good distribution. 6-8 characters = ~2B-218T combinations (sufficient for MVP scale). Collision retry is acceptable for low-traffic MVP.

**Alternatives considered**:

- Sequential IDs: Predictable, enables enumeration attacks
- Nanoid: Similar properties, base58 more common
- UUID: Too long for manual entry (37 chars)
- Hash of room ID: Deterministic but still long

### Decision 3: Creator-only update permissions

**Choice**: Only the device that created the room (creator_device_id) can PATCH room configuration.

**Rationale**: Simple permission model for MVP. Prevents conflicts between members. Aligns with MVP non-goal of no admin roles.

**Alternatives considered**:

- Any member can update: Creates confusion and conflicts
- Role-based permissions: Over-engineering for MVP
- Immutable after creation: Too restrictive (can't fix typos)

### Decision 4: Capacity validation on updates

**Choice**: Allow increasing max_members freely, but prevent reducing below current member count. Check on PATCH operation.

**Rationale**: Prevents data inconsistency (more members than capacity). Allows rooms to grow. Forbidding reduction below current count is clear and safe.

**Alternatives considered**:

- Allow any capacity change: Could create inconsistent state
- Soft limit (warning but allow): Confusing UX
- Force kick members to reduce: Too complex for MVP

### Decision 5: Room persistence (no deletion in MVP)

**Choice**: Rooms persist indefinitely with no deletion API endpoint in MVP.

**Rationale**: Simplifies implementation, avoids cascade deletion complexity (members, scores). Inactive rooms are harmless. Can add deletion post-MVP if needed.

**Alternatives considered**:

- Soft delete with archived flag: Adds complexity
- Hard delete with cascade: Requires careful transaction handling
- MVP decision: ship without deletion, revisit if storage costs issue

## Risks / Trade-offs

**[Risk]** Invite code collisions in base58 space → **Mitigation**: Retry logic on unique constraint violation, 6-8 char space is large enough for MVP scale

**[Risk]** Rooms accumulate indefinitely, storage costs → **Mitigation**: Accept for MVP, add room archival/deletion post-MVP if needed

**[Risk]** Creator device loss = no one can update room → **Mitigation**: Accept for MVP, add admin transfer in future

**[Trade-off]** Simplicity vs. flexibility: Choosing simple creator-only permissions trades advanced room management for MVP speed

**[Trade-off]** Immutable invite codes: Cannot revoke/rotate codes, but simplifies implementation and UX

## Migration Plan

**Deployment:**

1. Deploy database migration: Create `rooms` table with indexes (invite_code unique, creator_device_id for lookups)
2. Add RLS policies: Allow insert (authenticated), select (member check), update (creator check)
3. Deploy API endpoints: POST, GET, PATCH /api/rooms
4. Deploy mobile app: Add room creation and list UI

**Rollback:**

- If migration fails: Revert migration, no data loss
- If API issues: Revert API deployment, rooms table remains but unused
- If mobile issues: Hotfix or revert mobile release

**Post-deployment verification:**

- Create test room and verify invite code uniqueness
- Verify RLS policies prevent unauthorized updates
- Test capacity validation on member count edge cases

## Open Questions

- Should we add invite code expiration in v2? (Low priority - increases complexity)
- How to handle room ownership transfer if creator loses device? (Deferred to post-MVP based on user feedback)
