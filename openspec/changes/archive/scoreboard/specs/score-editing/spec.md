## ADDED Requirements

### Requirement: Score increment and decrement

The system SHALL allow members to increment or decrement scores by specified delta values.

#### Scenario: Increment score by positive delta

- **WHEN** a member sends PATCH with delta=+1
- **THEN** the system increases the score by 1

#### Scenario: Decrement score by negative delta

- **WHEN** a member sends PATCH with delta=-1
- **THEN** the system decreases the score by 1

#### Scenario: Apply arbitrary delta values

- **WHEN** a member sends PATCH with any integer delta (e.g., +10, -5)
- **THEN** the system applies the delta to the current score

### Requirement: Score edit validation

The system SHALL validate score edit requests before applying changes.

#### Scenario: Authenticated device required

- **WHEN** an unauthenticated request attempts to edit a score
- **THEN** the system returns 401 Unauthorized

#### Scenario: Member must exist in room

- **WHEN** a device attempts to edit a score but is not a member of the room
- **THEN** the system returns 403 Forbidden

#### Scenario: Enforce score edit policy

- **WHEN** a score edit request is received
- **THEN** the system validates the request against the room's scoreEditPolicy before allowing the change

### Requirement: Score constraints

The system SHALL enforce score value constraints to prevent invalid states.

#### Scenario: Scores can be negative

- **WHEN** a score update results in a negative value
- **THEN** the system allows negative scores (no lower bound)

#### Scenario: Scores have no upper bound

- **WHEN** a score update results in a very large value
- **THEN** the system allows arbitrarily large scores (no upper bound in MVP)

### Requirement: Transaction safety for score updates

The system SHALL use database transactions to ensure score updates are atomic and consistent.

#### Scenario: Score update uses transaction

- **WHEN** a score update request is processed
- **THEN** the system wraps the read-modify-write operation in a database transaction

#### Scenario: Failed update rolls back

- **WHEN** a score update fails due to constraint violation or error
- **THEN** the system rolls back the transaction and returns error without partial update

### Requirement: Optimistic concurrency handling

The system SHALL handle concurrent score edits gracefully without data loss.

#### Scenario: Concurrent edits both succeed

- **WHEN** two members edit different scores simultaneously
- **THEN** both updates are applied successfully

#### Scenario: Concurrent edits to same score both apply

- **WHEN** two members edit the same score simultaneously with different deltas
- **THEN** both deltas are applied (e.g., +1 and +2 result in +3 total)
