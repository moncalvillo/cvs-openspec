-- Create devices table for device-based identity system
CREATE TABLE IF NOT EXISTS public.devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create index on device_id for fast lookups
CREATE INDEX IF NOT EXISTS idx_devices_device_id ON public.devices(device_id);

-- Add comment for documentation
COMMENT ON TABLE public.devices IS 'Stores device identities for device-based authentication';
COMMENT ON COLUMN public.devices.device_id IS 'Client-generated UUID v4 that uniquely identifies a device';
