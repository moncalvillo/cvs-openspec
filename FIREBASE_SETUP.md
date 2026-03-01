# Firebase Setup Guide

This document explains how to configure Firebase for the application backend.

## Firestore Structure

### Collections

#### 1. `devices`

Stores registered devices.

```
devices/{deviceId}
  - device_id: string (UUID)
  - created_at: timestamp
```

#### 2. `rooms`

Stores created rooms.

```
rooms/{roomId}
  - name: string
  - description: string (optional)
  - created_by: string (creator's device_id)
  - invite_code: string (7 characters, unique)
  - score_edit_policy: "own" | "any"
  - max_members: number | null
  - member_count: number
  - created_at: timestamp
  - updated_at: timestamp
```

#### 3. `rooms/{roomId}/members` (Subcollection)

Members of each room.

```
rooms/{roomId}/members/{deviceId}
  - device_id: string
  - room_id: string
  - display_name: string | null
  - score: number
  - joined_at: timestamp
```

## Firebase Project Configuration

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Firestore Database in production mode

### 2. Get Service Account Credentials

1. Go to Project Settings → Service Accounts
2. Click "Generate new private key"
3. Download the JSON file with credentials
4. Extract the following values from the JSON file:
   - `project_id`
   - `private_key`
   - `client_email`

### 3. Configure Environment Variables

Edit `api/.env` with your credentials:

```bash
DATABASE_PROVIDER=firebase

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"

PORT=3000
NODE_ENV=development
```

**Important**: The private key must include line breaks `\n` and be enclosed in double quotes.

## Firestore Security Rules

Configure the following security rules in Firestore Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if device is registered
    function isRegisteredDevice(deviceId) {
      return exists(/databases/$(database)/documents/devices/$(deviceId));
    }

    // Devices collection - allow creation and read only
    match /devices/{deviceId} {
      allow create: if true;
      allow read: if true;
      allow update, delete: if false;
    }

    // Rooms collection
    match /rooms/{roomId} {
      allow read: if true; // Anyone can read rooms (for invite codes)
      allow create: if request.auth != null || isRegisteredDevice(request.resource.data.created_by);
      allow update: if request.auth != null || isRegisteredDevice(request.resource.data.created_by);
      allow delete: if false; // Prevent room deletion

      // Room members subcollection
      match /members/{deviceId} {
        allow read: if true; // Members can see all members
        allow create: if request.auth != null || isRegisteredDevice(deviceId);
        allow update: if request.auth != null || isRegisteredDevice(deviceId);
        allow delete: if request.auth != null || isRegisteredDevice(deviceId);
      }
    }
  }
}
```

**Note**: These rules allow operations without Firebase Auth because we use device ID-based authentication in the backend. For production, consider implementing Firebase Auth.

## Firestore Indexes

Firestore automatically creates simple indexes, but for composite queries you need to manually create indexes:

### Required Indexes

1. **Rooms by invite_code**
   - Collection: `rooms`
   - Fields: `invite_code` (Ascending)

2. **Members by device_id (Collection Group)**
   - Collection Group: `members`
   - Fields:
     - `device_id` (Ascending)

Firestore will show you a link in the console when you try to execute a query that requires an index.

## Migration from Supabase

If you're migrating from Supabase, follow these steps:

### 1. Export Data from Supabase

```sql
-- Export devices
COPY (SELECT * FROM devices) TO '/tmp/devices.csv' CSV HEADER;

-- Export rooms
COPY (SELECT * FROM rooms) TO '/tmp/rooms.csv' CSV HEADER;

-- Export room_members
COPY (SELECT * FROM room_members) TO '/tmp/room_members.csv' CSV HEADER;
```

### 2. Import to Firestore

Use a migration script (create separate script if needed) or import manually:

```typescript
// Example import script
import admin from "firebase-admin";
import * as fs from "fs";
import * as csv from "csv-parser";

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// Import devices
fs.createReadStream("devices.csv")
  .pipe(csv())
  .on("data", async (row) => {
    await db
      .collection("devices")
      .doc(row.id)
      .set({
        device_id: row.device_id,
        created_at: admin.firestore.Timestamp.fromDate(
          new Date(row.created_at),
        ),
      });
  });

// Similar for rooms and members...
```

## Testing

### Test Connection

```bash
cd api
npm run dev
```

The server should start without errors if credentials are correct.

### Test Endpoints

```bash
# Register device
curl -X POST http://localhost:3000/api/devices \
  -H "Content-Type: application/json" \
  -d '{"deviceId": "550e8400-e29b-41d4-a716-446655440000"}'

# Create room
curl -X POST http://localhost:3000/api/rooms \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: 550e8400-e29b-41d4-a716-446655440000" \
  -d '{"name": "Test Room", "maxMembers": 10, "scoreEditPolicy": "any"}'

# Join room
curl -X POST http://localhost:3000/api/rooms/join/ABCD123 \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: 550e8400-e29b-41d4-a716-446655440000" \
  -d '{"displayName": "Player 1"}'

# Get scoreboard
curl -X GET http://localhost:3000/api/rooms/{roomId}/scoreboard \
  -H "X-Device-ID: 550e8400-e29b-41d4-a716-446655440000"
```

### Run Test Script

```bash
cd api
bash test-endpoints.sh
```

This script tests all 13 API endpoints with a complete E2E flow.

## Troubleshooting

### Error: "PERMISSION_DENIED"

- Verify that Security Rules are configured correctly
- Ensure the device_id exists in the `devices` collection

### Error: "Invalid private key"

- Verify that the private key has correct line breaks `\n`
- Make sure it's enclosed in double quotes in the `.env` file

### Error: "Project not found"

- Verify that `FIREBASE_PROJECT_ID` is correct
- Ensure the project is enabled in Firebase Console

### Firestore: "Missing or insufficient permissions"

- Review Security Rules in Firestore Console
- Verify that the Service Account has necessary permissions

### Error: "FAILED_PRECONDITION" (9)

- Missing Firestore index for collection group query
- Go to Firebase Console → Firestore → Indexes
- Create index for `members` collection group with `device_id` field

## Monitoring

- **Firebase Console**: Review Firestore usage and errors
- **Logs**: `firebase functions:log` (if using Cloud Functions)
- **Backend Logs**: Errors are printed to Express server console

## Costs

Firebase Firestore has a free plan (Spark Plan) with limits:

- 1 GB storage
- 50,000 reads/day
- 20,000 writes/day
- 20,000 deletes/day

For more information: https://firebase.google.com/pricing

## Repository Pattern Implementation

The backend uses the Repository Pattern to abstract database operations:

### Structure

```
api/
  repositories/
    interfaces/          # Repository contracts
      IDeviceRepository.ts
      IRoomRepository.ts
      IRoomMemberRepository.ts
    firebase/           # Firebase implementations
      FirebaseDeviceRepository.ts
      FirebaseRoomRepository.ts
      FirebaseRoomMemberRepository.ts
    factory.ts          # Provider selection logic
    index.ts            # Singleton exports
```

### Switching Database Providers

To switch between Firebase and Supabase (or add new providers):

1. Set `DATABASE_PROVIDER` in `.env`:

   ```bash
   DATABASE_PROVIDER=firebase  # or supabase
   ```

2. Implement the repository interfaces for the new provider in `repositories/{provider}/`

3. Update `repositories/factory.ts` to include the new provider

This pattern ensures clean separation of concerns and makes database migrations straightforward.
