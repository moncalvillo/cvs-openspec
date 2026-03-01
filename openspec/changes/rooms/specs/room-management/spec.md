## ADDED Requirements

### Requirement: Room creation

The system SHALL allow authenticated devices to create new rooms with configuration options.

#### Scenario: Create room with basic configuration

- **WHEN** an authenticated device sends POST /api/rooms with name and maxMembers
- **THEN** the system creates a room, assigns the device as creator, generates a unique invite code, and returns room details

#### Scenario: Create room with mode selection

- **WHEN** a device creates a room with mode set to "individual" or "teams"
- **THEN** the system stores the mode and enforces it for scoreboard operations

#### Scenario: Create room with score edit policy

- **WHEN** a device creates a room with scoreEditPolicy set to "own" or "any"
- **THEN** the system stores the policy and enforces it for score editing operations

#### Scenario: Room creation requires authentication

- **WHEN** an unauthenticated device attempts to create a room
- **THEN** the system returns 401 Unauthorized

### Requirement: Unique invite code generation

The system SHALL generate a globally unique invite code for each room upon creation.

#### Scenario: Invite code is unique

- **WHEN** a room is created
- **THEN** the system generates a 6-8 character alphanumeric code that does not conflict with existing codes

#### Scenario: Invite code avoids confusing characters

- **WHEN** an invite code is generated
- **THEN** the system excludes characters that can be confused (0/O, 1/I/l)

#### Scenario: Invite code is case-insensitive

- **WHEN** an invite code is used to join a room
- **THEN** the system accepts the code regardless of letter casing

### Requirement: Room retrieval

The system SHALL allow devices to retrieve room details and list their memberships.

#### Scenario: Get room details by ID

- **WHEN** a device sends GET /api/rooms/:roomId
- **THEN** the system returns room configuration, creator, member count, and creation timestamp

#### Scenario: List rooms for device

- **WHEN** a device sends GET /api/rooms?deviceId={deviceId}
- **THEN** the system returns all rooms where the device is a member

#### Scenario: Non-member cannot access private room details

- **WHEN** a device that is not a member requests room details
- **THEN** the system returns 403 Forbidden

### Requirement: Room configuration updates

The system SHALL allow room creators to update room configuration.

#### Scenario: Update room name

- **WHEN** the room creator sends PATCH /api/rooms/:roomId with a new name
- **THEN** the system updates the room name and returns updated room details

#### Scenario: Update room capacity

- **WHEN** the room creator updates maxMembers
- **THEN** the system updates the capacity if new value is greater than or equal to current member count

#### Scenario: Prevent capacity reduction below current members

- **WHEN** the creator attempts to reduce maxMembers below current member count
- **THEN** the system returns 400 Bad Request with error message

#### Scenario: Non-creator cannot update room

- **WHEN** a device that is not the room creator attempts to update room configuration
- **THEN** the system returns 403 Forbidden

### Requirement: Room persistence

The system SHALL persist rooms indefinitely until explicitly deleted.

#### Scenario: Room data persists across sessions

- **WHEN** a room is created
- **THEN** the room remains accessible across all device sessions and app restarts

#### Scenario: Room configuration is immutable except via update API

- **WHEN** a room is created with specific configuration
- **THEN** the configuration persists unchanged unless explicitly updated via PATCH endpoint
