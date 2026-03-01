## ADDED Requirements

### Requirement: Generate shareable link

The system SHALL generate shareable invite links for rooms using the room's invite code.

#### Scenario: Generate link in format app://join/{code}

- **WHEN** a room member requests a shareable link
- **THEN** the system generates a link in format `app://join/{inviteCode}`

#### Scenario: Link includes invite code

- **WHEN** a shareable link is generated
- **THEN** the link contains the room's unique invite code as the path parameter

### Requirement: Share invite via native sharing

The system SHALL allow users to share invite links using the device's native share functionality.

#### Scenario: Open native share sheet with invite link

- **WHEN** a user clicks "Share Invite" button
- **THEN** the system opens the native share sheet with pre-filled shareable link

#### Scenario: Share sheet includes multiple sharing options

- **WHEN** the native share sheet is displayed
- **THEN** the user can choose from available apps (WhatsApp, SMS, email, clipboard, etc.)

### Requirement: Display QR code for in-person sharing

The system SHALL display QR codes for rooms to enable in-person invitation.

#### Scenario: Display QR code on room details screen

- **WHEN** a user views room details
- **THEN** the system displays a QR code encoding the shareable invite link

#### Scenario: QR code updates if invite code changes

- **WHEN** a room's invite code changes (future feature)
- **THEN** the QR code regenerates with the new invite code

### Requirement: Copy invite code to clipboard

The system SHALL allow users to copy the invite code directly to clipboard for manual sharing.

#### Scenario: Copy code button copies to clipboard

- **WHEN** a user clicks "Copy Code" button
- **THEN** the system copies the invite code to clipboard and shows confirmation

#### Scenario: Clipboard contains plain text code

- **WHEN** the invite code is copied
- **THEN** the clipboard contains only the alphanumeric code (no formatting or URL)
