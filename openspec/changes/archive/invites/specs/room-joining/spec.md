## ADDED Requirements

### Requirement: Join room via invite code

The system SHALL allow devices to join rooms by providing a valid invite code.

#### Scenario: Successful join with valid code

- **WHEN** a device submits a valid invite code via POST /api/rooms/:inviteCode/join
- **THEN** the system creates a member record, associates device with room, sets initial score to 0, and returns room details

#### Scenario: Join fails with invalid code

- **WHEN** a device submits an invite code that does not exist
- **THEN** the system returns 404 Not Found with error message

#### Scenario: Invite code is case-insensitive

- **WHEN** a device submits an invite code with different casing than stored
- **THEN** the system matches the code regardless of case

### Requirement: Join validation - capacity check

The system SHALL prevent devices from joining rooms that have reached maximum capacity.

#### Scenario: Join fails when room is full

- **WHEN** a device attempts to join a room where member count equals maxMembers
- **THEN** the system returns 403 Forbidden with "room at capacity" message

#### Scenario: Join succeeds when room has space

- **WHEN** a device attempts to join a room where member count is less than maxMembers
- **THEN** the system allows the join and creates member record

### Requirement: Join validation - duplicate membership

The system SHALL prevent devices from joining the same room multiple times.

#### Scenario: Join fails for existing member

- **WHEN** a device that is already a member attempts to join the same room
- **THEN** the system returns 409 Conflict with "already a member" message

#### Scenario: Join succeeds for new device

- **WHEN** a device that is not a member attempts to join a room
- **THEN** the system creates a new member record

### Requirement: Deep link support for invite links

The system SHALL support deep linking to enable joining rooms via shareable links.

#### Scenario: Deep link opens app and processes join

- **WHEN** a user clicks a shareable link in format `app://join/{inviteCode}`
- **THEN** the app opens (or launches if not running) and initiates join flow with the invite code

#### Scenario: Deep link on iOS uses Universal Links

- **WHEN** the app is configured on iOS
- **THEN** the system uses Universal Links (HTTPS domain with associated domains configuration)

#### Scenario: Deep link on Android uses App Links

- **WHEN** the app is configured on Android
- **THEN** the system uses App Links (HTTPS domain with intent filters)

### Requirement: QR code generation

The system SHALL generate QR codes encoding shareable invite links for easy in-person sharing.

#### Scenario: Generate QR code for room

- **WHEN** a room member requests a QR code for the room
- **THEN** the system generates a QR code encoding the shareable link `app://join/{inviteCode}`

#### Scenario: QR code is scannable by standard QR readers

- **WHEN** a QR code is generated
- **THEN** the code follows standard QR code format and can be scanned by any QR reader application

### Requirement: QR code scanning

The system SHALL allow devices to scan QR codes to join rooms.

#### Scenario: Scan QR code to join room

- **WHEN** a user scans a room's QR code using the in-app scanner
- **THEN** the app extracts the invite code from the URL and initiates join flow

#### Scenario: Camera permission required for scanning

- **WHEN** a user attempts to scan a QR code without granting camera permission
- **THEN** the system prompts for camera permission before enabling scanner

#### Scenario: Invalid QR code shows error

- **WHEN** a user scans a QR code that does not encode a valid room invite link
- **THEN** the system displays an error message and allows retry
