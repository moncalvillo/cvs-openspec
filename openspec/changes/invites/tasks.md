## 1. Backend - Join Room API

- [ ] 1.1 Create POST /api/rooms/:inviteCode/join endpoint handler
- [ ] 1.2 Implement case-insensitive invite code lookup
- [ ] 1.3 Add validation: room exists (404 if not found)
- [ ] 1.4 Add validation: room not at capacity (403 if full)
- [ ] 1.5 Add validation: device not already member (409 if duplicate)
- [ ] 1.6 Create member record with score=0, display_name=null, joined_at=now
- [ ] 1.7 Return room details and new membership
- [ ] 1.8 Add integration tests for all validation scenarios

## 2. Deep Linking Configuration - iOS

- [ ] 2.1 Add associated domains entitlement to Xcode project
- [ ] 2.2 Create apple-app-site-association JSON file
- [ ] 2.3 Host file at https://{domain}/.well-known/apple-app-site-association
- [ ] 2.4 Configure AppDelegate to handle universal link URLs
- [ ] 2.5 Test universal links on physical iOS device

## 3. Deep Linking Configuration - Android

- [ ] 3.1 Add intent filters to AndroidManifest.xml for app://join/\* pattern
- [ ] 3.2 Create assetlinks.json file with app signature
- [ ] 3.3 Host file at https://{domain}/.well-known/assetlinks.json
- [ ] 3.4 Configure MainActivity to handle deep link intents
- [ ] 3.5 Test app links on physical Android device

## 4. Mobile App - Deep Link Handling

- [ ] 4.1 Install react-native deep linking library or use built-in Linking API
- [ ] 4.2 Create deep link parser to extract invite code from app://join/{code}
- [ ] 4.3 Implement app launch handler for deep links (cold start)
- [ ] 4.4 Implement app resume handler for deep links (warm start)
- [ ] 4.5 Navigate to join flow screen with pre-filled invite code
- [ ] 4.6 Test deep link handling in app-not-running and app-backgrounded states

## 5. Mobile App - Join Flow UI

- [ ] 5.1 Create join room screen with invite code input field
- [ ] 5.2 Add "Join Room" button calling POST /api/rooms/:inviteCode/join
- [ ] 5.3 Display validation errors (room not found, full, already member)
- [ ] 5.4 Navigate to room details screen on successful join
- [ ] 5.5 Add loading state during join API call
- [ ] 5.6 Handle network errors with retry option

## 6. Mobile App - QR Code Generation

- [ ] 6.1 Install react-native-qrcode-svg library
- [ ] 6.2 Create QR code component rendering invite link
- [ ] 6.3 Add QR code display to room details screen
- [ ] 6.4 Ensure QR code is large enough to scan easily
- [ ] 6.5 Add "Share QR Code" button to save/share image

## 7. Mobile App - QR Code Scanning

- [ ] 7.1 Install react-native-camera or expo-camera library
- [ ] 7.2 Create QR scanner screen with camera view
- [ ] 7.3 Request camera permissions before activating scanner
- [ ] 7.4 Parse scanned QR code and extract invite code
- [ ] 7.5 Handle invalid QR codes with error message
- [ ] 7.6 Navigate to join flow with scanned code

## 8. Mobile App - Invite Sharing

- [ ] 8.1 Create "Share Invite" button on room details screen
- [ ] 8.2 Implement native share sheet with shareable link
- [ ] 8.3 Add "Copy Code" button to copy invite code to clipboard
- [ ] 8.4 Show confirmation toast after copying code
- [ ] 8.5 Display shareable link in readable format for manual sharing

## 9. Testing & Validation

- [ ] 9.1 Test join flow with valid invite code
- [ ] 9.2 Test join validation errors (not found, full, duplicate)
- [ ] 9.3 Test deep links on iOS (Universal Links)
- [ ] 9.4 Test deep links on Android (App Links)
- [ ] 9.5 Test QR code generation and scanning end-to-end
- [ ] 9.6 Verify camera permissions prompt and denial handling
- [ ] 9.7 Test native share sheet on multiple platforms
