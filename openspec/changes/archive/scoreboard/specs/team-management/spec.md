## ADDED Requirements

### Requirement: Team creation

The system SHALL allow members to create teams in rooms with teams mode.

#### Scenario: Create team with name

- **WHEN** a member sends POST /api/rooms/:roomId/teams with team name
- **THEN** the system creates a team record with initial score=0

#### Scenario: Team names are unique per room

- **WHEN** a member attempts to create a team with a name that already exists in the room
- **THEN** the system returns 409 Conflict

### Requirement: Assign members to teams

The system SHALL allow assigning members to teams in teams mode rooms.

#### Scenario: Assign member to team

- **WHEN** a member is assigned to a team via POST /api/rooms/:roomId/teams/:teamId/members
- **THEN** the system creates a team_member record

#### Scenario: Remove previous team assignment

- **WHEN** a member who already belongs to a team is assigned to a different team
- **THEN** the system removes the old team_member record and creates a new one

#### Scenario: Unassigned members have no team

- **WHEN** a member joins a teams mode room
- **THEN** the member is initially not assigned to any team until explicitly assigned

### Requirement: Retrieve teams and members

The system SHALL allow retrieval of teams with their member lists.

#### Scenario: List all teams in room

- **WHEN** a member requests GET /api/rooms/:roomId/teams
- **THEN** the system returns all teams with their scores

#### Scenario: Include team members in response

- **WHEN** teams are retrieved
- **THEN** each team includes a list of assigned members with their display names

### Requirement: Edit team names

The system SHALL allow editing team names.

#### Scenario: Update team name

- **WHEN** a member sends PATCH /api/rooms/:roomId/teams/:teamId with new name
- **THEN** the system updates the team name if unique within the room

#### Scenario: Prevent duplicate team names

- **WHEN** a team name update would create a duplicate name
- **THEN** the system returns 409 Conflict

### Requirement: Team score editing

The system SHALL allow editing team scores in teams mode.

#### Scenario: Edit team score with delta

- **WHEN** a member sends PATCH /api/rooms/:roomId/teams/:teamId/score with delta
- **THEN** the system applies the delta to the team's score atomically

#### Scenario: Enforce score edit policy for teams

- **WHEN** a team score edit is requested
- **THEN** the system enforces the room's scoreEditPolicy (own team vs any team)
