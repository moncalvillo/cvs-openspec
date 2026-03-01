## Why

The app requires a simple identity system for the MVP to track users across sessions and associate them with rooms. Traditional account systems (email/password, OAuth) create friction and slow down onboarding. A device-based identity allows instant usage without login, making the MVP experience frictionless while deferring complex account features to post-MVP.

## What Changes

- Generate and store unique device identifier on first app launch
- Register device identity with backend (Supabase)
- Include deviceId in all API requests for authentication
- Store deviceId securely on device using platform-appropriate storage

## Capabilities

### New Capabilities

- `device-identity`: Device-based identity generation, storage, and authentication

### Modified Capabilities

<!-- No existing capabilities are being modified -->

## Impact

- **Mobile app**: New identity initialization flow on first launch
- **Backend**: New devices table and authentication mechanism
- **API**: All endpoints must accept and validate deviceId
- **Data model**: Device ID becomes the foreign key for room memberships
