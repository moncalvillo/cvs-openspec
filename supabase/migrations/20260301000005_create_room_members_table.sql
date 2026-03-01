-- Create room_members junction table
CREATE TABLE room_members (
  device_id UUID NOT NULL REFERENCES devices(device_id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  display_name TEXT,
  score INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (device_id, room_id),
  CONSTRAINT display_name_length CHECK (display_name IS NULL OR (LENGTH(display_name) > 0 AND LENGTH(display_name) <= 50))
);

-- Create indexes for common queries
CREATE INDEX idx_room_members_room ON room_members(room_id);
CREATE INDEX idx_room_members_device ON room_members(device_id);
CREATE INDEX idx_room_members_joined_at ON room_members(joined_at DESC);

-- Add comment documentation
COMMENT ON TABLE room_members IS 'Junction table tracking device membership in rooms';
COMMENT ON COLUMN room_members.display_name IS 'User-selected display name for this room (optional, can be set after joining)';
COMMENT ON COLUMN room_members.score IS 'Current score for this member in this room';
COMMENT ON COLUMN room_members.joined_at IS 'Timestamp when device joined the room';
