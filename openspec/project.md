# Project Vision — Persistent Score Rooms

## 1. One-sentence summary

A React Native mobile app where friends join persistent rooms and keep long-lived scoreboards (individual or teams), with quick score editing and easy room sharing.

## 2. Problem & motivation

Friend groups often track informal ongoing “scores” (cards, bets, who invited whom, etc.). Existing solutions are either too heavy or not persistent across devices. This app provides a lightweight, always-available shared scoreboard that persists indefinitely.

## 3. Target users

- Friend groups and families tracking recurring scores over time.
- Casual players who want fast scoring with minimal friction.

## 4. Core concepts (domain language)

- **Device Identity (MVP)**: a unique identifier stored on the device and used as the user identity (no accounts initially).
- **Room**: a shared space where a scoreboard persists indefinitely.
- **Member / Player**: a device identity participating in a room, with a room-scoped display name.
- **Team mode**: rooms may use teams instead of individuals.
- **Invite**: a share mechanism to join a room (code/link/QR).

## 5. Product goals (what success looks like)

- Create a room in seconds.
- Join a room instantly via code/link/QR.
- Scores persist indefinitely and sync across devices.
- Score editing is fast (+/−) and simple.
- Minimalist, modern UI.

## 6. Non-goals (explicitly out of scope for MVP)

- User accounts (email/SSO). Future possible, not MVP.
- Admin/owner roles, moderation, kicking users, or advanced room management.
- Audit/history of score edits (only current score matters in MVP).
- Rule enforcement for games (the app tracks scores; it does not enforce game rules).
- Payments / money handling.

## 7. MVP scope

### 7.1 Identity model (MVP decision)

- The app uses a **device-based identity** (`deviceId`) stored locally on first run.
- This `deviceId` is stored server-side and represents the member identity.
- No login required.
- **Known tradeoff**: changing phones or reinstalling may lose identity unless we later add accounts or backup.

### 7.2 Room creation

When creating a room, the creator can configure:

- Room name
- Max members (capacity)
- Mode: **individual** or **teams**
- Score edit policy:
  - Default: members can edit **their own** score
  - Optional: members can edit **anyone’s** score (room setting)

Room creation returns shareable join mechanisms:

- Short code (6–8 chars)
- Shareable link
- QR code (encodes link or code)

### 7.3 Joining a room

- A user can join an existing room via:
  - Code
  - Link
  - QR
- On join, a member is created with:
  - Display name within that room (can be changed later)
  - Initial score = 0 (or team score if in team mode)

### 7.4 In-room experience

- Shows a live scoreboard (members or teams).
- Members can increment/decrement scores according to room policy.
- A member can change their **display name** for that room.

### 7.5 Persistence

- Rooms and scores persist indefinitely (no expiration in MVP).
- Data is stored in **Supabase Postgres** and synced across devices.

## 8. UX principles

- Modern, minimalist, fast.
- Create/join flows should be frictionless.
- Score changes should feel instant and reversible (+/−).

## 9. Tech constraints (initial)

- Mobile app: **React Native**
- Backend/data: **Supabase** (Postgres; Realtime optional)
- Keep dependencies minimal.

## 10. Security & privacy baseline

- Room access requires a valid invite (code/link/QR).
- Rooms should not be publicly discoverable.
- Collect minimal user data (no email/profile in MVP).

## 11. Suggested initial roadmap (change-friendly)

1. Device identity + Room create + Join (code/link) + Scoreboard basic
2. Permissions policy (self vs others)
3. Teams mode
4. QR share
5. Realtime + conflict handling
6. UI/UX polish

## 12. Open questions (deferred; do not assume)

1. Realtime requirement (Supabase Realtime vs refresh)
2. Offline edits + sync strategy
3. Invite rotation / revocation
4. Identity recovery (accounts, backups, migration)
