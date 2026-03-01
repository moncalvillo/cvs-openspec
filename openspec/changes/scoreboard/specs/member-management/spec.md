## ADDED Requirements

### Requirement: Member persistence

The system SHALL store member records persistently in the database.

#### Scenario: Member survives app restarts

- **WHEN** a member is created
- **THEN** the member record persists across all app sessions and device restarts

#### Scenario: Member data includes all required fields

- **WHEN** a member record is stored
- **THEN** the system persists member_id, room_id, device_id, display_name, score, and joined_at

### Requirement: List members in room

The system SHALL allow retrieval of all members in a specific room.

#### Scenario: Get all room members

- **WHEN** a member requests GET /api/rooms/:roomId/members
- **THEN** the system returns all members associated with the room

#### Scenario: Members ordered by join time

- **WHEN** the member list is retrieved
- **THEN** the system returns members sorted by joined_at ascending (oldest first)

### Requirement: Member authorization checks

The system SHALL verify member authorization for member-specific operations.

#### Scenario: Device must be member to view scoreboard

- **WHEN** a device requests scoreboard for a room
- **THEN** the system verifies the device is a member before returning data

#### Scenario: Device can only edit own member record

- **WHEN** a device attempts to update a member record
- **THEN** the system verifies the member_id belongs to the authenticated device
