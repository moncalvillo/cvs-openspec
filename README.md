# Count vs - Firebase Scoreboard API

A real-time scoreboard API built with Express, TypeScript, and Firebase Firestore using the Repository Pattern.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Firebase project with Firestore enabled

### Installation

```bash
# Install backend dependencies
cd api
npm install

# Install mobile dependencies
cd ../mobile
npm install
```

### Configuration

1. Copy `.env.example` to `.env` in the `api` folder
2. Add your Firebase credentials (see [FIREBASE_SETUP.md](FIREBASE_SETUP.md))
3. Configure Firestore security rules (see [firestore.rules](firestore.rules))

### Running the Backend

```bash
cd api
npm run dev
```

Server will start on `http://localhost:3000`

### Running the Mobile App

```bash
cd mobile
npm start
```

Scan the QR code with Expo Go app on your phone.

### Testing

```bash
# Run unit tests
cd api
npm test

# Run E2E endpoint tests
cd api
bash test-endpoints.sh
```

## 📁 Project Structure

```
.
├── api/                          # Backend Express API
│   ├── firebase/                 # Firebase Admin SDK config
│   ├── repositories/             # Repository Pattern implementation
│   │   ├── interfaces/           # Repository contracts
│   │   ├── firebase/             # Firebase/Firestore implementations
│   │   ├── factory.ts            # Provider selection
│   │   └── index.ts              # Singleton exports
│   ├── routes/                   # API endpoints
│   ├── middleware/               # Express middleware
│   ├── utils/                    # Utilities (invite code generation)
│   ├── __tests__/                # Unit tests
│   └── test-endpoints.sh         # E2E test script
│
├── mobile/                       # React Native Expo app
│   ├── src/
│   │   ├── api/                  # API client
│   │   ├── hooks/                # Custom React hooks
│   │   ├── screens/              # App screens
│   │   └── config.ts             # App configuration
│   └── App.tsx                   # Root component
│
├── openspec/                     # OpenSpec change documentation
├── firestore.rules               # Firestore security rules
├── FIREBASE_SETUP.md             # Firebase setup guide
└── FIREBASE_CONSOLE_SETUP.md     # Manual Firebase Console steps
```

## 🏗️ Architecture

### Repository Pattern

The backend uses the Repository Pattern to abstract database operations, making it easy to switch between different database providers (Firebase, Supabase, etc.).

**Key benefits:**
- ✅ Clean separation of concerns
- ✅ Easy to test with mocks
- ✅ Database-agnostic business logic
- ✅ Simple provider switching via `.env`

### API Endpoints

- `POST /api/devices` - Register device
- `POST /api/rooms` - Create room
- `GET /api/rooms` - List user's rooms
- `GET /api/rooms/:roomId` - Get room details
- `PATCH /api/rooms/:roomId` - Update room
- `POST /api/rooms/join/:inviteCode` - Join room
- `DELETE /api/rooms/:roomId/leave` - Leave room
- `GET /api/rooms/:roomId/scoreboard` - Get scoreboard
- `PATCH /api/rooms/:roomId/members/:deviceId/score` - Update score
- `PATCH /api/rooms/:roomId/members/:deviceId/name` - Update display name

## 🔧 Configuration

### Environment Variables

```bash
# Database Provider
DATABASE_PROVIDER=firebase          # Options: firebase, supabase

# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Server Configuration
PORT=3000
NODE_ENV=development
```

### Firebase Console Setup

1. **Security Rules**: Copy from [firestore.rules](firestore.rules) to Firebase Console
2. **Indexes**: Create collection group index for `members` with `device_id` field

See [FIREBASE_CONSOLE_SETUP.md](FIREBASE_CONSOLE_SETUP.md) for detailed instructions.

## 📊 Database Schema

### Firestore Collections

**devices**
```
devices/{deviceId}
  - device_id: string (UUID)
  - created_at: timestamp
```

**rooms**
```
rooms/{roomId}
  - name: string
  - description: string | null
  - created_by: string (device_id)
  - invite_code: string (7 chars, uppercase)
  - score_edit_policy: "own" | "any"
  - max_members: number | null
  - member_count: number
  - created_at: timestamp
  - updated_at: timestamp
```

**members** (subcollection)
```
rooms/{roomId}/members/{deviceId}
  - device_id: string
  - room_id: string
  - display_name: string | null
  - score: number
  - joined_at: timestamp
```

## 🧪 Testing

### Unit Tests
- 30/51 tests passing
- Firebase mocks configured with Jest
- Test environment bypasses device authentication

### E2E Tests
```bash
cd api
bash test-endpoints.sh
```

Tests complete flow:
1. Register 2 devices
2. Create room
3. Update room
4. Join room (both devices)
5. Get scoreboard
6. Update scores
7. Update display names
8. Leave room

## 📝 OpenSpec Integration

This project uses [OpenSpec](https://openspec.io) to document architectural changes:

- Device identity management
- Room creation and management
- Invite system
- Scoreboard functionality

All changes are archived in `openspec/changes/archive/`.

## 🚢 Deployment

### Backend
- Deploy to any Node.js hosting (Vercel, Railway, Fly.io, etc.)
- Ensure `.env` variables are set
- Firebase service account credentials secured

### Mobile
- Build with EAS Build
- Deploy to App Store / Google Play

### Firebase
- Apply security rules from `firestore.rules`
- Create required indexes
- Monitor usage in Firebase Console

## 📚 Documentation

- [FIREBASE_SETUP.md](FIREBASE_SETUP.md) - Complete Firebase setup guide
- [FIREBASE_CONSOLE_SETUP.md](FIREBASE_CONSOLE_SETUP.md) - Manual configuration steps
- [firestore.rules](firestore.rules) - Security rules ready to deploy

## 🔒 Security

- Device-based authentication (UUID v4)
- Firestore security rules enforce access control
- Service account credentials in `.env` (gitignored)
- No Firebase Auth required (simplified for MVP)

## 📄 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Run tests: `npm test`
4. Commit using conventional commits
5. Open a pull request

## 📞 Support

For issues or questions, please open a GitHub issue.
