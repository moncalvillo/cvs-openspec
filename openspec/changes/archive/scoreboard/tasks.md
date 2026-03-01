## 1. Database Schema - Members and Teams

- [ ] 1.1 Create `members` table migration with columns: id, room_id, device_id, display_name, score, joined_at
- [ ] 1.2 Add foreign keys from members to rooms and devices tables
- [ ] 1.3 Add unique constraint on (room_id, device_id) to prevent duplicate memberships
- [ ] 1.4 Create `teams` table with columns: id, room_id, name, score
- [ ] 1.5 Add unique constraint on (room_id, name) for teams
- [ ] 1.6 Create `team_members` table with columns: id, team_id, member_id
- [ ] 1.7 Add foreign keys from team_members to teams and members
- [ ] 1.8 Add RLS policies for members, teams, team_members tables

## 2. Backend - Scoreboard Retrieval API

- [ ] 2.1 Create GET /api/rooms/:roomId/scoreboard endpoint handler
- [ ] 2.2 Implement individual mode: query members ordered by score DESC
- [ ] 2.3 Implement teams mode: query teams with members ordered by score DESC
- [ ] 2.4 Add member authorization check (403 if not room member)
- [ ] 2.5 Include display_name placeholders for null names
- [ ] 2.6 Add integration tests for both modes

## 3. Backend - Score Editing API

- [ ] 3.1 Create PATCH /api/rooms/:roomId/members/:memberId/score endpoint
- [ ] 3.2 Parse and validate delta value from request body
- [ ] 3.3 Fetch room and verify score edit policy
- [ ] 3.4 If policy="own", verify authenticated device owns the member
- [ ] 3.5 Execute atomic score update: UPDATE members SET score = score + $delta WHERE id = $memberId
- [ ] 3.6 Wrap update in transaction with FOR UPDATE lock
- [ ] 3.7 Return updated member with new score
- [ ] 3.8 Add integration tests for policy enforcement and concurrent updates

## 4. Backend - Team Score Editing API

- [ ] 4.1 Create PATCH /api/rooms/:roomId/teams/:teamId/score endpoint
- [ ] 4.2 Implement similar delta logic as member score editing
- [ ] 4.3 Enforce score edit policy for teams (own team vs any team)
- [ ] 4.4 Add integration tests for team score updates

## 5. Backend - Member Management API

- [ ] 5.1 Create PATCH /api/rooms/:roomId/members/:memberId endpoint for display name
- [ ] 5.2 Validate authenticated device owns the member
- [ ] 5.3 Update display_name and return updated member
- [ ] 5.4 Create GET /api/rooms/:roomId/members endpoint to list all members
- [ ] 5.5 Add integration tests for member updates and retrieval

## 6. Backend - Team Management API

- [ ] 6.1 Create POST /api/rooms/:roomId/teams endpoint to create teams
- [ ] 6.2 Validate unique team name within room
- [ ] 6.3 Create POST /api/rooms/:roomId/teams/:teamId/members endpoint to assign member
- [ ] 6.4 Implement reassignment logic (remove old team_member if exists)
- [ ] 6.5 Create GET /api/rooms/:roomId/teams endpoint to list teams with members
- [ ] 6.6 Create PATCH /api/rooms/:roomId/teams/:teamId endpoint to update team name
- [ ] 6.7 Add integration tests for all team operations

## 7. Mobile App - Scoreboard Display UI

- [ ] 7.1 Create scoreboard screen showing members or teams sorted by score
- [ ] 7.2 Display score prominently with large font
- [ ] 7.3 Show display names (or "Unnamed Player" placeholder)
- [ ] 7.4 Add visual distinction for current user's row
- [ ] 7.5 Implement pull-to-refresh to reload scoreboard
- [ ] 7.6 Handle loading and error states

## 8. Mobile App - Score Editing UI

- [ ] 8.1 Add +/- buttons next to each score entry
- [ ] 8.2 Implement optimistic UI update on button press
- [ ] 8.3 Call PATCH /api/rooms/:roomId/members/:memberId/score with delta
- [ ] 8.4 Revert optimistic update if API call fails
- [ ] 8.5 Disable buttons if policy="own" and not current user's score
- [ ] 8.6 Add haptic feedback on button press (iOS/Android)
- [ ] 8.7 Show loading indicator during API call

## 9. Mobile App - Display Name Editing

- [ ] 9.1 Add edit button next to user's own display name
- [ ] 9.2 Show inline text input or modal for editing
- [ ] 9.3 Call PATCH /api/rooms/:roomId/members/:memberId on save
- [ ] 9.4 Update local state and UI after successful save
- [ ] 9.5 Handle validation errors (empty name, too long)

## 10. Mobile App - Teams Mode UI

- [ ] 10.1 Create team creation flow (form with team name input)
- [ ] 10.2 Display teams in scoreboard with expandable member lists
- [ ] 10.3 Add team assignment UI (dropdown or modal to select team)
- [ ] 10.4 Implement team score editing with +/- buttons
- [ ] 10.5 Show team membership badges on member list

## 11. Real-time Sync (Optional)

- [ ] 11.1 Configure Supabase Realtime for members and teams tables
- [ ] 11.2 Subscribe to scoreboard changes on scoreboard screen mount
- [ ] 11.3 Update UI when INSERT/UPDATE/DELETE events received
- [ ] 11.4 Implement polling fallback if Realtime unavailable
- [ ] 11.5 Add connection status indicator
- [ ] 11.6 Test real-time updates across multiple devices

## 12. Testing & Validation

- [ ] 12.1 Test scoreboard display in both individual and teams modes
- [ ] 12.2 Verify score edit policy enforcement (own vs any)
- [ ] 12.3 Test concurrent score edits from multiple devices
- [ ] 12.4 Verify atomic updates prevent lost updates
- [ ] 12.5 Test display name editing and validation
- [ ] 12.6 Test team creation, assignment, and reassignment
- [ ] 12.7 Verify RLS policies prevent unauthorized access
- [ ] 12.8 Test real-time sync across devices (if implemented)
