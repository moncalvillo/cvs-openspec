# Scoreboard MVP - Deployment & Testing Guide

## Architecture Overview

```
┌─────────────────┐
│  Mobile App     │
│  (React Native) │
│  Expo ~50.0     │
└────────┬────────┘
         │ HTTP + X-Device-ID header
         ↓
┌─────────────────┐
│  Express API    │
│  Port 3000      │
│  TypeScript     │
└────────┬────────┘
         │ Supabase Client (service_role)
         ↓
┌─────────────────┐
│  Supabase       │
│  PostgreSQL     │
│  + RLS Policies │
└─────────────────┘
```

## Quick Start

### 1. Deploy Supabase Migrations

Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) to:

- Create Supabase project
- Run 6 migration files
- Get API credentials

### 2. Configure Environment

#### Backend

```bash
cd api
cp .env.example .env
# Edit .env with your Supabase credentials
```

#### Mobile

Edit `mobile/src/config.ts`:

```typescript
export const API_URL = "http://localhost:3000"; // Use ngrok for physical devices
export const SUPABASE_URL = "https://your-project.supabase.co";
export const SUPABASE_ANON_KEY = "your-anon-key";
```

### 3. Install Dependencies

```bash
# Backend
cd api
npm install

# Mobile
cd mobile
npm install
```

### 4. Start Services

#### Terminal 1: Backend Server

```bash
cd api
npm run dev
```

Expected output: `Server running on port 3000`

#### Terminal 2: Mobile App

```bash
cd mobile
npm start
```

Choose platform:

- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code for physical device

## End-to-End Testing Flow

### Test 1: Device Registration (Automatic)

1. Launch app
2. Should show "Initializing..." briefly
3. Should navigate to Home screen
4. Check backend logs for `POST /api/devices`

**Expected**: Device UUID saved in SecureStore/AsyncStorage

### Test 2: Create Room

1. Tap "Create Room"
2. Fill form:
   - Name: "Test Room"
   - Mode: Individual
   - Policy: Own Score Only
   - Max Members: 10
3. Tap "Create Room"
4. Should see invite code in alert (e.g., "AbC123Xy")
5. Tap OK → navigates to Scoreboard

**Expected**: Room appears in database with unique invite_code

### Test 3: Join Room (Second Device)

1. Open app on second device/simulator
2. Tap "Join Room"
3. Enter invite code from step 2
4. Tap "Join Room"
5. Should see success alert
6. Tap OK → navigates to Scoreboard

**Expected**: Both devices see 2 members in scoreboard

### Test 4: Update Display Name

1. On Scoreboard screen
2. Tap your display name (shows "Anonymous")
3. Enter new name: "Player 1"
4. Tap "Save"
5. Should update immediately

**Expected**: Name appears in member list and persists on refresh

### Test 5: Score Updates (Own Policy)

1. Try to edit your own score: ✅ Should see +/- buttons
2. Tap "+" button → score increments
3. Tap "-" button → score decrements
4. Try to edit other member's score: ❌ Should NOT see buttons

**Expected**: Only own score editable when policy is "own"

### Test 6: Score Updates (Any Policy)

1. Go back to Home
2. Create new room with "Anyone Can Edit" policy
3. Join from second device
4. Both devices should see +/- buttons for ALL members
5. Edit any member's score from either device

**Expected**: All scores editable from any device

### Test 7: Scoreboard Ranking

1. Update scores to different values:
   - Player 1: 50 points
   - Player 2: 30 points
   - Player 3: 80 points
2. Pull to refresh
3. Should see members sorted: #1 Player 3 (80), #2 Player 1 (50), #3 Player 2 (30)

**Expected**: Members always sorted by score DESC

### Test 8: Leave Room

1. Tap "Leave Room"
2. Confirm in alert
3. Should navigate to Home
4. Room should NOT appear in "My Rooms" list
5. Other devices should still see the room (member count reduced by 1)

**Expected**: Member removed from room_members table

### Test 9: Room List & Details

1. Create multiple rooms (3-5)
2. Join some rooms from second device
3. Go to Home screen
4. Should see list of all rooms you're in
5. Tap any room → navigates to Scoreboard

**Expected**: Rooms persist across app restarts (pull to refresh)

### Test 10: Offline/Network Errors

1. Disconnect network
2. Try to create room → should show error message
3. Try to update score → should show error
4. Reconnect network
5. Pull to refresh → should load data

**Expected**: Graceful error handling, no crashes

## API Endpoints Reference

### Device Registration

```
POST /api/devices
Body: { "device_id": "uuid-v4" }
Response: { "id": "1", "device_id": "...", "created_at": "..." }
```

### Room Management

```
POST /api/rooms                           # Create room
GET /api/rooms                            # List my rooms
GET /api/rooms/:roomId                    # Room details
PATCH /api/rooms/:roomId                  # Update room (creator only)
POST /api/rooms/join/:inviteCode          # Join via invite code
DELETE /api/rooms/:roomId/leave           # Leave room
```

### Scoreboard

```
GET /api/rooms/:roomId/scoreboard                                  # Get members (sorted by score)
PATCH /api/rooms/:roomId/members/:deviceId/score                   # Update score (delta-based)
PATCH /api/rooms/:roomId/members/:deviceId/name                    # Update display name
```

All endpoints except `POST /api/devices` require `X-Device-ID` header.

## Common Issues

### Issue: "Network request failed"

**Solution**:

- Backend not running? Check `npm run dev` in api/
- Wrong API_URL? Use ngrok for physical devices
- CORS error? Check Express CORS config in api/index.ts

### Issue: "Device not registered"

**Solution**:

- Delete app and reinstall (clears SecureStore)
- Check backend logs for device registration success
- Verify X-Device-ID header in API client

### Issue: "Cannot update score" (403 Forbidden)

**Solution**:

- Check room's `score_edit_policy` setting
- Verify you're a member of the room (joined via invite)
- Ensure device_id in request matches authenticated device

### Issue: Invite code not found

**Solution**:

- Code is case-sensitive and exact match
- Codes are 6-8 characters (base58: A-Z, a-z, 0-9 excluding 0, O, I, l)
- Check room exists: `SELECT * FROM rooms WHERE invite_code = 'CODE'`

### Issue: RLS policy errors

**Solution**:

- Backend uses **service_role** key (bypasses RLS)
- Check `.env` file has correct `SUPABASE_SERVICE_KEY`
- Verify migrations ran successfully (9 policies total)

## Performance Notes

- **Score updates**: Delta-based (send +1/-1, not absolute values)
- **Scoreboard refresh**: Manual pull-to-refresh (no real-time sync in MVP)
- **Room list**: Auto-fetches on mount, manual refresh available
- **Capacity**: Rooms support up to 50 members (configurable on creation)

## Security Notes

- **Device IDs**: UUID v4, stored securely (SecureStore → AsyncStorage fallback)
- **Authentication**: Header-based (X-Device-ID), no passwords
- **Authorization**: RLS policies enforce creator-only updates, member-only access
- **Invite codes**: Base58 encoded (6-8 chars), collision retry (5 attempts)

## Next Steps (Post-MVP)

Not implemented in current version:

- Real-time score sync (Supabase Realtime)
- Teams mode functionality
- Push notifications
- User avatars
- Chat/comments
- Game history/analytics
- Admin dashboard

See `openspec/changes/*/tasks.md` for deferred tasks.

## Project Structure

```
.
├── api/                    # Express backend
│   ├── index.ts           # Server entry point
│   ├── routes/            # API endpoint handlers
│   ├── middleware/        # Auth middleware
│   ├── utils/             # Invite code generator
│   └── __tests__/         # Backend tests
├── mobile/                # React Native app
│   ├── App.tsx            # Navigation setup
│   ├── src/
│   │   ├── screens/       # UI screens
│   │   ├── hooks/         # Business logic hooks
│   │   ├── api/           # HTTP client
│   │   └── utils/         # Device identity storage
│   └── __tests__/         # Mobile tests
├── supabase/
│   └── migrations/        # 6 SQL migration files
└── openspec/
    └── changes/           # 4 change specifications
```

## Support

For issues or questions:

1. Check error logs in terminal
2. Review migration status in Supabase dashboard
3. Verify environment variables are correct
4. Test API endpoints with curl/Postman
5. Check RLS policies in Supabase Table Editor
