## Context

Rooms already have invite codes (from rooms change). Users need friendly ways to share these codes beyond manual entry. React Native supports deep linking and camera access. The app needs to work across iOS and Android with platform-specific deep linking configuration.

## Goals / Non-Goals

**Goals:**

- Enable three invitation methods: manual code entry, shareable links, QR codes
- Configure deep linking for iOS (Universal Links) and Android (App Links)
- Implement join validation (capacity, duplicate membership)
- Provide native sharing experience

**Non-Goals:**

- Invite expiration or revocation
- Invitation analytics or tracking
- Email-based invitations
- Invite permissions (any member can invite in MVP)

## Decisions

### Decision 1: Deep link scheme - app://join/{inviteCode}

**Choice**: Use custom URL scheme `app://` with path `/join/{inviteCode}`.

**Rationale**: Simple, clear intent. Custom scheme works on both platforms. Universal Links (iOS) and App Links (Android) provide better UX (no disambiguation dialog) but require HTTPS domain.

**Alternatives considered**:

- HTTPS links only: Requires web hosting for /.well-known files
- Custom scheme only: Works but shows disambiguation dialog
- Hybrid approach (selected): Configure both for best UX

### Decision 2: QR code library - react-native-qrcode-svg

**Choice**: Use `react-native-qrcode-svg` for QR generation, `react-native-camera` or Expo Camera for scanning.

**Rationale**: Well-maintained, supports SVG rendering (scalable), small bundle size. Camera library provides cross-platform camera access with permissions handling.

**Alternatives considered**:

- Native QR generation: More complex, platform-specific code
- HTML5 canvas-based: Performance issues on low-end devices
- Expo Camera vs react-native-camera: Expo simpler if already using Expo

### Decision 3: Join endpoint - POST /api/rooms/:inviteCode/join

**Choice**: Join endpoint accepts inviteCode in path, deviceId in body or header.

**Rationale**: RESTful pattern. Invite code in path makes URL shareable. Device ID from authentication header.

**Alternatives considered**:

- POST /api/rooms/:roomId/join: Requires looking up roomId from code first
- POST /api/join: Less RESTful, harder to discover
- Selected approach is most intuitive

### Decision 4: Validation order: room exists → capacity → duplicate

**Choice**: Check validations in sequence: (1) room exists, (2) not at capacity, (3) device not already member.

**Rationale**: Fail fast with most specific error. Room existence check is cheapest query. Order provides best error messages.

**Alternatives considered**:

- Single query with all checks: Harder to provide specific error messages
- Different order: Less logical progression

### Decision 5: Member creation on successful join

**Choice**: Create member record with initial score = 0, display_name = null (prompt later), joined_at = now.

**Rationale**: Defer name selection to allow fast join. User can set name after joining. Zero score is safe default.

**Alternatives considered**:

- Prompt for name during join: Adds friction
- Generate default name: Confusing ("Guest 1")
- Selected approach balances speed and UX

## Risks / Trade-offs

**[Risk]** Deep link configuration errors prevent link joining → **Mitigation**: Fallback to manual code entry, test on real devices, document setup steps

**[Risk]** Camera permissions denied blocks QR scanning → **Mitigation**: Graceful fallback to manual code entry, clear permission rationale

**[Risk]** QR codes may be hard to scan in poor lighting → **Mitigation**: Display code alongside QR for manual entry fallback

**[Trade-off]** Custom scheme vs HTTPS deep links: Custom scheme works immediately but shows disambiguation dialog; HTTPS requires domain setup but better UX

**[Trade-off]** Single join endpoint for all methods vs separate endpoints: Single endpoint is simpler but combines multiple concerns

## Migration Plan

**Deployment:**

1. Deploy backend: Add POST /api/rooms/:inviteCode/join endpoint with validation logic
2. Configure deep linking: Set up /.well-known files for Universal/App Links on hosting domain
3. Deploy mobile app: Add deep link handlers, QR generation/scanning, join flow UI
4. Test deep links on real devices (simulators may not fully support Universal Links)

**iOS Universal Links setup:**

- Add associated domains entitlement
- Host apple-app-site-association file at https://{domain}/.well-known/
- Configure app delegate to handle universal links

**Android App Links setup:**

- Add intent filters in AndroidManifest.xml
- Host assetlinks.json at https://{domain}/.well-known/
- Configure deep link handling in MainActivity

**Rollback:**

- If deep links fail: Manual code entry still works
- If QR fails: Links and manual entry still work
- Graceful degradation built into design

## Open Questions

- Should we support web fallback for users without app installed? (Low priority - mobile-first MVP)
- Add invite link click analytics? (Deferred to post-MVP)
