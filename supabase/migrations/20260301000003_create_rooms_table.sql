-- Create enum types for room configuration
CREATE TYPE room_mode AS ENUM ('individual', 'teams');
CREATE TYPE score_edit_policy AS ENUM ('own', 'any');

-- Create rooms table
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  creator_device_id UUID NOT NULL REFERENCES devices(device_id) ON DELETE RESTRICT,
  max_members INTEGER NOT NULL DEFAULT 10 CHECK (max_members > 0 AND max_members <= 100),
  mode room_mode NOT NULL DEFAULT 'individual',
  score_edit_policy score_edit_policy NOT NULL DEFAULT 'any',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  invite_code TEXT NOT NULL UNIQUE,
  CONSTRAINT name_length CHECK (LENGTH(name) > 0 AND LENGTH(name) <= 100)
);

-- Create indexes for common queries
CREATE INDEX idx_rooms_creator ON rooms(creator_device_id);
CREATE UNIQUE INDEX idx_rooms_invite_code ON rooms(invite_code);
CREATE INDEX idx_rooms_created_at ON rooms(created_at DESC);

-- Add comment documentation
COMMENT ON TABLE rooms IS 'Rooms are shared spaces where devices collaborate on scoreboards';
COMMENT ON COLUMN rooms.invite_code IS 'Base58 encoded 6-8 character unique code for joining room';
COMMENT ON COLUMN rooms.max_members IS 'Maximum number of devices allowed in room (1-100)';
COMMENT ON COLUMN rooms.mode IS 'Scoring mode: individual (each device tracked separately) or teams (devices grouped)';
COMMENT ON COLUMN rooms.score_edit_policy IS 'Who can edit scores: own (only own scores) or any (any member can edit all scores)';
