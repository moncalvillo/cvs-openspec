## Why

The scoreboard is the core feature - the reason the app exists. Users need to view current scores, quickly edit them (+ /- buttons), and see updates from other members in real-time. This is where all the previous work (identity, rooms, invites) comes together to deliver actual value.

## What Changes

- Create members and teams data models for room participants
- Implement scoreboard retrieval APIs (individual and team modes)
- Add score editing operations with validation against room policy
- Create score display UI with real-time updates
- Implement +/- buttons for quick score adjustments
- Add display name editing for room members
- Support both individual and team scoring modes

## Capabilities

### New Capabilities

- `scoreboard-display`: View and render scoreboards for rooms in both modes
- `score-editing`: Update scores with policy enforcement and validation
- `member-management`: Create members on join, edit display names
- `team-management`: Create teams and assign members (teams mode only)

### Modified Capabilities

<!-- No existing capabilities are being modified -->

## Impact

- **Backend**: New tables for members, teams, team_members with RLS policies
- **API**: New endpoints for GET/PATCH scoreboard and member operations
- **Mobile app**: Scoreboard screen, score editing UI, real-time sync logic
- **Dependencies**: Requires rooms and device-identity capabilities
- **Performance**: Consider caching and real-time subscription optimization
