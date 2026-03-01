# invites

## Status

`proposed`

## Context

Users need to invite friends to their rooms in a simple and fast way. The system must support multiple invitation methods.

## Decision

Implement a flexible invitation system with three methods:

### 1. Short code

- 6-8 character alphanumeric code
- Automatically generated when creating the room
- Users can manually enter the code in the app

### 2. Shareable link

- Deep link: `app://join/{inviteCode}`
- Can be shared by any means (WhatsApp, SMS, etc.)
- When opening the link, the app automatically processes the join

### 3. QR Code

- Encodes the shareable link
- Can be scanned from the app with the camera
- Useful for in-person invitations

### Join Flow

1. User receives invitation (code/link/QR)
2. POST /api/rooms/:inviteCode/join with deviceId
3. Backend validates:
   - Room exists and is active
   - maxMembers has not been reached
   - Device is not already a member
4. Creates member with initial score = 0
5. Returns room details and membership

## Consequences

### Positive

- Multiple methods adapt to different usage contexts
- Frictionless UX (no accounts required)
- Invites don't expire (MVP simplicity)

### Negative

- Anyone with the code can join (no advanced access control)
- No pending invitations or approvals

### Neutral

- Expired or limited invites can be added in the future

## Implementation notes

- Code should be case-insensitive to facilitate manual entry
- Avoid confusing characters (0/O, 1/I/l)
- Use library like `react-native-qrcode-svg` to generate QR
- Use `react-native-camera` or expo camera to scan QR
- Deep linking: configure on iOS (Universal Links) and Android (App Links)
