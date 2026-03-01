# Supabase Setup Guide

This guide covers deploying the database migrations to your Supabase project.

## Prerequisites

1. Create a Supabase project at https://supabase.com
2. Install Supabase CLI: `npm install -g supabase`

## Option 1: Via Supabase Dashboard (Easiest)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Execute each migration file in order:

### Migration 1: Create Devices Table

```sql
-- Copy content from supabase/migrations/20260301000001_create_devices_table.sql
```

### Migration 2: Devices RLS Policies

```sql
-- Copy content from supabase/migrations/20260301000002_add_devices_rls_policies.sql
```

### Migration 3: Create Rooms Table

```sql
-- Copy content from supabase/migrations/20260301000003_create_rooms_table.sql
```

### Migration 4: Rooms RLS Policies

```sql
-- Copy content from supabase/migrations/20260301000004_add_rooms_rls_policies.sql
```

### Migration 5: Create Room Members Table

```sql
-- Copy content from supabase/migrations/20260301000005_create_room_members_table.sql
```

### Migration 6: Room Members RLS Policies

```sql
-- Copy content from supabase/migrations/20260301000006_add_room_members_rls_policies.sql
```

## Option 2: Via Supabase CLI

1. Initialize Supabase in your project:

```bash
cd /path/to/project
supabase init
```

2. Link to your remote project:

```bash
supabase link --project-ref <your-project-ref>
```

3. Push migrations:

```bash
supabase db push
```

## Verify Installation

Run these queries in SQL Editor to verify tables exist:

```sql
-- Check tables
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('devices', 'rooms', 'room_members');

-- Check RLS policies
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname = 'public';
```

Expected output:

- 3 tables: `devices`, `rooms`, `room_members`
- 9 RLS policies total

## Environment Variables

After deploying migrations, update your environment files:

### Backend (api/.env)

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
PORT=3000
```

Get these values from:

- Supabase Dashboard → Settings → API
- **SUPABASE_URL**: Project URL
- **SUPABASE_SERVICE_KEY**: service_role key (secret!)

### Mobile (mobile/src/config.ts)

```typescript
export const API_URL = "http://localhost:3000"; // or your deployed API URL
export const SUPABASE_URL = "https://your-project.supabase.co";
export const SUPABASE_ANON_KEY = "your-anon-key-here";
```

Get **SUPABASE_ANON_KEY** from: Settings → API → anon public key

## Test Database Connection

Run this SQL query to test:

```sql
-- Insert test device
INSERT INTO devices (device_id)
VALUES ('test-device-123');

-- Query devices
SELECT * FROM devices;

-- Cleanup
DELETE FROM devices WHERE device_id = 'test-device-123';
```

## Troubleshooting

### RLS Policies Not Working

- Ensure RLS is enabled: `ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;`
- Check policy definitions match migration files

### Foreign Key Errors

- Ensure migrations run in order (1 through 6)
- Verify `devices` table exists before creating `room_members`

### Permission Errors

- Use **service_role** key in backend (bypasses RLS)
- Use **anon** key in mobile (enforces RLS)

## Next Steps

After migrations are deployed:

1. Update `.env` files with actual credentials
2. Restart backend server
3. Test API endpoints
4. Run mobile app
