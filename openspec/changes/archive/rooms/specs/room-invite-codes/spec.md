## ADDED Requirements

### Requirement: Invite code generation

The system SHALL generate a unique invite code when a room is created.

#### Scenario: Generate unique 6-8 character code

- **WHEN** a room is created
- **THEN** the system generates an alphanumeric code between 6 and 8 characters long

#### Scenario: Ensure global uniqueness

- **WHEN** an invite code is generated
- **THEN** the system verifies the code does not exist for any other room and regenerates if collision detected

#### Scenario: Use URL-safe characters

- **WHEN** an invite code is generated
- **THEN** the system uses only alphanumeric characters (A-Z, a-z, 0-9) excluding confusing characters (0, O, 1, I, l)

### Requirement: Invite code validation

The system SHALL validate invite codes when devices attempt to join rooms.

#### Scenario: Valid invite code resolves to room

- **WHEN** a device provides a valid invite code
- **THEN** the system resolves the code to the corresponding room ID

#### Scenario: Invalid invite code returns error

- **WHEN** a device provides an invite code that does not exist
- **THEN** the system returns 404 Not Found

#### Scenario: Case-insensitive validation

- **WHEN** a device provides an invite code with mixed or different casing than stored
- **THEN** the system matches the code regardless of case (e.g., "ABC123" matches "abc123")

### Requirement: Invite code immutability

The system SHALL NOT allow modification of a room's invite code after creation.

#### Scenario: Invite code cannot be changed

- **WHEN** an attempt is made to update a room's invite code via PATCH /api/rooms/:roomId
- **THEN** the system ignores the invite code field and returns 400 Bad Request if only inviteCode is provided

#### Scenario: Invite code persists for room lifetime

- **WHEN** a room exists
- **THEN** the invite code remains valid and unchanged unless the room is deleted
