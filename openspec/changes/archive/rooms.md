# rooms

## Status

`proposed`

## Context

Users need to create and manage rooms (shared spaces) where persistent scoreboards are maintained. Each room has specific configurations and multiple members.

## Decision

Implement the Room model with the following characteristics:

### Room Properties

- **roomId**: unique UUID
- **name**: descriptive name of the room
- **creatorDeviceId**: deviceId of the creator
- **maxMembers**: maximum capacity (configurable on creation)
- **mode**: `individual` or `teams`
- **scoreEditPolicy**:
  - `own` (default): members can only edit their own score
  - `any`: members can edit any score
- **createdAt**: creation timestamp
- **inviteCode**: short code to join (6-8 alphanumeric characters)

### Operations

- **POST /api/rooms**: create new room
- **GET /api/rooms/:roomId**: get room details
- **PATCH /api/rooms/:roomId**: update configuration (name, etc.)
- **GET /api/rooms?deviceId={deviceId}**: list rooms where the device is a member

## Consequences

### Positive

- Flexible model that supports different game modes
- Simple invites via short code
- Per-room configuration allows different use cases

### Negative

- Rooms persist indefinitely (consider future cleanup)
- No admin roles in MVP (intentional limitation)

### Neutral

- More configurations can be added in the future without breaking changes

## Implementation notes

- Supabase table: `rooms` with RLS policies
- The inviteCode must be globally unique
- Generate inviteCode using base58 or similar (no confusing characters)
- Shareable link: `app://join/{inviteCode}`
- QR code encodes the shareable link
