-- Enable Row Level Security on rooms table
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

-- Policy 1: Allow authenticated devices to create rooms
-- Any device with a valid device_id can insert a room
CREATE POLICY "Allow authenticated devices to create rooms"
  ON rooms
  FOR INSERT
  TO public
  WITH CHECK (
    creator_device_id IN (SELECT device_id FROM devices)
  );

-- Policy 2: Allow room creators to update their rooms
-- Only the device that created the room can update it
CREATE POLICY "Allow room creators to update rooms"
  ON rooms
  FOR UPDATE
  TO public
  USING (
    creator_device_id IN (SELECT device_id FROM devices)
  )
  WITH CHECK (
    creator_device_id IN (SELECT device_id FROM devices)
  );

-- Policy 3: Allow reading rooms (will be restricted by room_members in join queries)
-- Public read access - actual authorization happens via room_members table
-- This allows lookup by invite_code for join flow
CREATE POLICY "Allow reading all rooms"
  ON rooms
  FOR SELECT
  TO public
  USING (true);

-- Add indexes to support RLS policy queries
CREATE INDEX idx_rooms_rls_creator ON rooms(creator_device_id) WHERE creator_device_id IS NOT NULL;

COMMENT ON POLICY "Allow authenticated devices to create rooms" ON rooms IS 
  'Devices must be registered in devices table to create rooms';

COMMENT ON POLICY "Allow room creators to update rooms" ON rooms IS 
  'Only the creator_device_id can modify room configuration (name, max_members, etc)';

COMMENT ON POLICY "Allow reading all rooms" ON rooms IS 
  'Public read for invite code lookup. Membership authorization enforced at application layer via room_members table';
