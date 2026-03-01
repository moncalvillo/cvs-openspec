-- Enable Row Level Security on devices table
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to insert a new device (for registration)
CREATE POLICY "Allow device registration"
    ON public.devices
    FOR INSERT
    WITH CHECK (true);

-- Policy: Allow devices to select their own record by device_id
-- Note: In a real app, you'd verify the X-Device-ID header matches
-- For now, we allow select to enable device verification
CREATE POLICY "Allow device lookup"
    ON public.devices
    FOR SELECT
    USING (true);

-- Add comments
COMMENT ON POLICY "Allow device registration" ON public.devices IS 'Allows any client to register a new device';
COMMENT ON POLICY "Allow device lookup" ON public.devices IS 'Allows lookup of device records for validation';
