## ADDED Requirements

### Requirement: Member creation on room join

The system SHALL create a member record when a device joins a room.

#### Scenario: Create member with default values

- **WHEN** a device successfully joins a room via the join endpoint
- **THEN** the system creates a member record with score=0, display_name=null, joined_at=current timestamp

#### Scenario: Member associated with device and room

- **WHEN** a member is created
- **THEN** the system stores the device_id and room_id foreign keys

### Requirement: Display scoreboard for individual mode

The system SHALL display a scoreboard listing all members and their scores for rooms in individual mode.

#### Scenario: Retrieve scoreboard ordered by score

- **WHEN** a member requests GET /api/rooms/:roomId/scoreboard in individual mode
- **THEN** the system returns all members sorted by score descending

#### Scenario: Include member details in scoreboard

- **WHEN** the scoreboard is retrieved
- **THEN** each entry includes member_id, display_name (or placeholder), score, and joined_at

### Requirement: Display scoreboard for teams mode

The system SHALL display a scoreboard listing all teams and their scores for rooms in teams mode.

#### Scenario: Retrieve team scoreboard ordered by score

- **WHEN** a member requests GET /api/rooms/:roomId/scoreboard in teams mode
- **THEN** the system returns all teams sorted by score descending

#### Scenario: Include team members in scoreboard

- **WHEN** the team scoreboard is retrieved
- **THEN** each team entry includes team members list with their display names

### Requirement: Edit member display name

The system SHALL allow members to edit their display name within a room.

#### Scenario: Update display name

- **WHEN** a member sends PATCH /api/rooms/:roomId/members/:memberId with new display_name
- **THEN** the system updates the display name and returns updated member details

#### Scenario: Display name is room-scoped

- **WHEN** a device is a member of multiple rooms
- **THEN** the system allows different display names in each room independently

#### Scenario: Only member can edit own display name

- **WHEN** a device attempts to edit another member's display name
- **THEN** the system returns 403 Forbidden

### Requirement: Edit scores with policy enforcement

The system SHALL enforce the room's score edit policy when allowing score changes.

#### Scenario: Edit own score with "own" policy

- **WHEN** a member sends PATCH /api/rooms/:roomId/members/:memberId/score with policy="own"
- **THEN** the system allows the edit if memberId matches the authenticated device's member record

#### Scenario: Block editing others' scores with "own" policy

- **WHEN** a member attempts to edit another member's score and policy="own"
- **THEN** the system returns 403 Forbidden

#### Scenario: Edit any score with "any" policy

- **WHEN** a member sends PATCH /api/rooms/:roomId/members/:memberId/score with policy="any"
- **THEN** the system allows the edit regardless of which member is editing

### Requirement: Atomic score updates

The system SHALL update scores atomically to prevent race conditions.

#### Scenario: Apply delta to score

- **WHEN** a member sends score update with delta value (e.g., +1, -1, +5)
- **THEN** the system adds the delta to current score in a single atomic operation

#### Scenario: Return new score after update

- **WHEN** a score is updated
- **THEN** the system returns the updated score value in the response

#### Scenario: Concurrent updates do not conflict

- **WHEN** multiple members update scores simultaneously
- **THEN** the system processes each update atomically without data loss

### Requirement: Team management in teams mode

The system SHALL support creating teams and assigning members in rooms with teams mode.

#### Scenario: Create team in teams mode room

- **WHEN** a member creates a team in a teams mode room
- **THEN** the system creates a team record with name and initial score=0

#### Scenario: Assign member to team

- **WHEN** a member is assigned to a team
- **THEN** the system creates a team_member record linking member_id and team_id

#### Scenario: Member can belong to only one team per room

- **WHEN** a member is assigned to a team and already belongs to another team in the same room
- **THEN** the system removes the previous team assignment and creates the new one
