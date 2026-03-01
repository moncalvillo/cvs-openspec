# identity-device

## Status

`proposed`

## Context

The application needs a device-based identity system for the MVP. Each device must have a unique identifier that serves as the user identity without requiring accounts or login.

## Decision

Implement a device-based identity system (`deviceId`) that:

- Is automatically generated on the application's first launch
- Is stored locally in a persistent way
- Is registered in the backend (Supabase) to associate it with room memberships
- Acts as the unique user identifier in all interactions

## Consequences

### Positive

- Frictionless onboarding (no login required)
- Simple and fast implementation
- Privacy by default (no personal data required)

### Negative

- Device change or reinstallation loses identity
- No synchronization between devices of the same user
- Makes recovery of room access difficult

### Neutral

- Can migrate to an account system in the future while maintaining compatibility

## Implementation notes

- Use AsyncStorage or SecureStore to store deviceId locally
- Generate UUID v4 on first execution
- Backend endpoint: POST /api/devices to register the deviceId
- The deviceId is included in all requests as a header or auth token
