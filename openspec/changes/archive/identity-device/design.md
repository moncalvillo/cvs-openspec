## Context

The MVP requires user identity to associate devices with room memberships. Traditional authentication systems (email/password, OAuth) create onboarding friction. The app uses React Native for mobile development and Supabase for backend/database.

Current state: No identity system exists. This is the foundation for all multi-user features (rooms, memberships, scoreboard).

## Goals / Non-Goals

**Goals:**

- Enable frictionless onboarding (no login required)
- Uniquely identify devices across sessions
- Support backend association of devices with room memberships
- Use platform-appropriate secure storage

**Non-Goals:**

- User accounts (email, password, profile) - deferred to post-MVP
- Cross-device identity synchronization
- Identity recovery mechanisms
- Social login or OAuth providers

## Decisions

### Decision 1: Device-based identity using UUID v4

**Choice**: Generate UUID v4 on first launch, store locally, use as primary identifier.

**Rationale**: UUID v4 provides sufficient uniqueness (collision probability negligible for MVP scale), no coordination needed, generates instantly client-side.

**Alternatives considered**:

- Server-generated IDs: Adds network dependency and complexity
- ULID/nanoid: Minimal benefit over UUID v4 for this use case
- Fingerprinting: Unreliable and privacy concerns

### Decision 2: Storage priority - SecureStore → AsyncStorage

**Choice**: Use expo-secure-store on iOS/Android where available, fall back to AsyncStorage.

**Rationale**: SecureStore uses iOS Keychain and Android Keystore (encrypted, survives app reinstall on same device). AsyncStorage is plaintext but universally available.

**Alternatives considered**:

- SecureStore only: Would fail on platforms without support
- AsyncStorage only: Less secure but simpler
- Hybrid approach selected balances security and compatibility

### Decision 3: Backend registration via POST /api/devices

**Choice**: Client generates deviceId, then registers with backend by sending POST request on first launch or when unregistered.

**Rationale**: Client-first generation enables offline first launch (UX), backend registration provides validation point and enables future features (device management, revocation).

**Alternatives considered**:

- Server-generates-and-returns ID: Requires online first launch
- No backend registration: Loses validation and future extensibility

### Decision 4: Authentication via X-Device-ID header

**Choice**: Include deviceId in all authenticated requests as `X-Device-ID` header.

**Rationale**: Simple, explicit, easy to debug. Standard HTTP header patterns.

**Alternatives considered**:

- JWT with deviceId as subject: Over-engineering for MVP
- Query parameter: Less secure (logged, cached)
- Custom auth token: Unnecessary complexity

### Decision 5: Express API layer vs. direct Supabase client

**Choice**: Maintain simple Express.js API layer (TypeScript) as intermediary between mobile app and Supabase.

**Rationale**:

- Provides explicit API contract and validation layer
- Simplifies future integrations (webhooks, external services, rate limiting)
- Centralizes business logic outside of mobile client
- Enables backend-only features (cron jobs, batch operations)
- Minimal overhead for MVP - only implementing essential endpoints

**Alternatives considered**:

- Direct Supabase client from mobile: Simpler for MVP but loses centralized validation and future extensibility
- Supabase Edge Functions: Could replace Express but adds learning curve and vendor lock-in
- GraphQL API: Over-engineering for simple CRUD operations

**Implementation principle**: Keep Express layer thin - only essential endpoints, minimal middleware, delegate complex queries to Supabase RLS policies where possible.

## Risks / Trade-offs

**[Risk]** Device change or reinstall loses identity → **Mitigation**: Accept for MVP, document limitation, plan account system for v2

**[Risk]** AsyncStorage fallback is plaintext → **Mitigation**: Use SecureStore where available, acceptable for MVP (deviceId is not PII)

**[Risk]** No device management/revocation → **Mitigation**: Add backend endpoint for device deactivation post-MVP if needed

**[Trade-off]** Simplicity vs. robustness: Choosing device-based identity trades long-term user experience (multi-device) for MVP speed

## Migration Plan

**Deployment:**

1. Deploy backend: Create `devices` table with RLS policies
2. Deploy API: Add POST /api/devices endpoint and deviceId validation middleware
3. Deploy mobile app: Add identity initialization logic on launch

**Rollback:**

- If backend issues: Revert API and database changes, app will fail gracefully (no users yet in MVP)
- If mobile issues: Release hotfix with identity generation disabled, fallback to anonymous mode (not viable - requires identity for rooms)

**Post-deployment verification:**

- Monitor device registration success rate
- Verify deviceId validation on protected endpoints
- Test storage persistence across app restarts

## Open Questions

- Should deviceId storage be encrypted at rest even in AsyncStorage? (Low priority for MVP - deviceId is not sensitive)
- How to handle device cloning/emulators? (Accept risk for MVP, add device fingerprinting later if abuse detected)
