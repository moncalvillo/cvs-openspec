## Why

The core value of the app is persistent shared scoreboards. Users need a way to create and manage these shared spaces (rooms) where multiple devices can collaborate on tracking scores. Rooms provide the container for all scorekeeping activity and enable the invite/join flow.

## What Changes

- Create room data model with configuration options (name, capacity, mode, edit policy)
- Implement room creation API with automatic invite code generation
- Add room retrieval and update operations
- Generate unique shareable invite codes for each room
- Support both individual and team scoring modes per room
- Store room configuration and metadata persistently in Supabase

## Capabilities

### New Capabilities

- `room-management`: Room creation, configuration, retrieval, and updates
- `room-invite-codes`: Unique invite code generation and validation for rooms

### Modified Capabilities

<!-- No existing capabilities are being modified -->

## Impact

- **Backend**: New rooms table with RLS policies
- **API**: New endpoints for POST/GET/PATCH /api/rooms
- **Database**: Room data model becomes central to the application architecture
- **Dependencies**: Depends on device-identity for creator tracking
- **Mobile app**: Room creation and management UI flows
