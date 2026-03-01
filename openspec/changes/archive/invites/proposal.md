## Why

Users need easy ways to invite friends to rooms. Manual code entry works but is cumbersome. Supporting multiple invitation methods (code, link, QR) adapts to different usage contexts and makes sharing frictionless, which is critical for viral adoption and user satisfaction.

## What Changes

- Implement deep linking for shareable invite links
- Add QR code generation from invite codes
- Create QR code scanner for in-person invitations
- Build join room flow accepting code, link, or QR input
- Implement join validation (capacity, duplicate membership)
- Add POST /api/rooms/:inviteCode/join endpoint

## Capabilities

### New Capabilities

- `room-joining`: Join room via invite code, link, or QR with validation
- `invite-sharing`: Generate and share room invites via multiple methods

### Modified Capabilities

<!-- No existing capabilities are being modified -->

## Impact

- **Mobile app**: New join flow UI, QR scanner, deep linking configuration
- **iOS**: Universal Links configuration in associated domains
- **Android**: App Links configuration in manifest
- **API**: New join endpoint validates and creates memberships
- **Dependencies**: Requires room-invite-codes capability from rooms change
