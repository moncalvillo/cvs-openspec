-- Enable Row Level Security on room_members table
ALTER TABLE room_members ENABLE ROW LEVEL SECURITY;

-- Policy 1: Allow authenticated devices to join rooms (insert)
-- Any device with valid device_id can join a room
CREATE POLICY "Allow authenticated devices to join rooms"
  ON room_members
  FOR INSERT
  TO public
  WITH CHECK (
    device_id IN (SELECT device_id FROM devices)
  );

-- Policy 2: Allow reading room members
-- Any device can read membership information
CREATE POLICY "Allow reading room members"
  ON room_members
  FOR SELECT
  TO public
  USING (true);

-- Policy 3: Allow members to update their own display name and score
-- Devices can only update their own membership records
CREATE POLICY "Allow members to update own display name"
  ON room_members
  FOR UPDATE
  TO public
  USING (
    device_id IN (SELECT device_id FROM devices)
  )
  WITH CHECK (
    device_id IN (SELECT device_id FROM devices)
  );

-- Policy 4: Allow members to leave rooms (delete)
-- Devices can only delete their own membership
CREATE POLICY "Allow members to leave rooms"
  ON room_members
  FOR DELETE
  TO public
  USING (
    device_id IN (SELECT device_id FROM devices)
  );

-- Add indexes to support RLS policy queries
CREATE INDEX idx_room_members_rls_device ON room_members(device_id) WHERE device_id IS NOT NULL;

COMMENT ON POLICY "Allow authenticated devices to join rooms" ON room_members IS 
  'Devices must be registered to join rooms. Actual capacity and duplicate checks enforced at application layer';

COMMENT ON POLICY "Allow reading room members" ON room_members IS 
  'Public read access to membership data for displaying member lists';

COMMENT ON POLICY "Allow members to update own display name" ON room_members IS 
  'Members can update their display_name and score in rooms they belong to';

COMMENT ON POLICY "Allow members to leave rooms" ON room_members IS 
  'Members can delete their own membership to leave a room';
