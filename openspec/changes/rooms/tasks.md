## 1. Database Schema

- [ ] 1.1 Create `rooms` table migration with columns: id, name, creator_device_id, max_members, mode, score_edit_policy, created_at, invite_code
- [ ] 1.2 Add unique index on invite_code column
- [ ] 1.3 Add foreign key constraint from creator_device_id to devices table
- [ ] 1.4 Create enum types for mode (individual/teams) and score_edit_policy (own/any)
- [ ] 1.5 Add RLS policies: allow insert (authenticated), select (member check), update (creator check)

## 2. Backend - Invite Code Generation

- [ ] 2.1 Install base58 encoding library or implement custom encoder
- [ ] 2.2 Create invite code generator utility (6-8 chars, exclude confusing characters)
- [ ] 2.3 Implement collision detection and retry logic
- [ ] 2.4 Add unit tests for code generation (uniqueness, character set, length)

## 3. Backend - Room Creation API

- [ ] 3.1 Create POST /api/rooms endpoint handler
- [ ] 3.2 Validate request body (name, maxMembers, mode, scoreEditPolicy)
- [ ] 3.3 Generate invite code and insert room record
- [ ] 3.4 Handle invite code collision with retry
- [ ] 3.5 Return created room with all fields including invite code
- [ ] 3.6 Add integration tests for room creation

## 4. Backend - Room Retrieval API

- [ ] 4.1 Create GET /api/rooms/:roomId endpoint handler
- [ ] 4.2 Implement member authorization check (403 for non-members)
- [ ] 4.3 Create GET /api/rooms?deviceId={deviceId} endpoint for listing user's rooms
- [ ] 4.4 Add pagination support for room list endpoint
- [ ] 4.5 Add integration tests for room retrieval and authorization

## 5. Backend - Room Update API

- [ ] 5.1 Create PATCH /api/rooms/:roomId endpoint handler
- [ ] 5.2 Implement creator authorization check (403 for non-creator)
- [ ] 5.3 Add validation for capacity updates (cannot reduce below current member count)
- [ ] 5.4 Handle partial updates (allow updating name, maxMembers independently)
- [ ] 5.5 Return updated room details
- [ ] 5.6 Add integration tests for room updates and edge cases

## 6. Mobile App - Room Creation UI

- [ ] 6.1 Create room creation form with fields: name, max members, mode, edit policy
- [ ] 6.2 Add mode selector (individual/teams) with radio buttons or toggle
- [ ] 6.3 Add score edit policy selector with explanatory text
- [ ] 6.4 Wire form to POST /api/rooms endpoint
- [ ] 6.5 Display generated invite code after creation
- [ ] 6.6 Handle creation errors and display user-friendly messages

## 7. Mobile App - Room List and Details

- [ ] 7.1 Create room list screen fetching GET /api/rooms?deviceId={deviceId}
- [ ] 7.2 Display room cards with name, member count, mode badge
- [ ] 7.3 Implement pull-to-refresh for room list
- [ ] 7.4 Create room details screen showing full configuration
- [ ] 7.5 Add edit room button (visible only to creator)
- [ ] 7.6 Implement room update form with validation

## 8. Testing & Validation

- [ ] 8.1 Test room creation with all configuration combinations
- [ ] 8.2 Verify invite code uniqueness across multiple room creations
- [ ] 8.3 Test creator-only update permissions (non-creator blocked)
- [ ] 8.4 Verify capacity validation prevents invalid reductions
- [ ] 8.5 Test RLS policies prevent unauthorized access
