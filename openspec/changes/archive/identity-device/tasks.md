## 1. Backend Setup

- [x] 1.1 Create `devices` table in Supabase with columns: id (uuid), device_id (uuid unique), created_at (timestamp)
- [x] 1.2 Add RLS policies for devices table (allow insert, select by device_id)
- [x] 1.3 Create POST /api/devices endpoint to register new devices
- [x] 1.4 Add deviceId validation middleware for protected endpoints
- [x] 1.5 Test device registration endpoint with valid and invalid UUIDs

## 2. Mobile App - Storage Layer

- [x] 2.1 Install expo-secure-store dependency
- [x] 2.2 Create DeviceIdentity utility module with get/set methods
- [x] 2.3 Implement SecureStore storage with AsyncStorage fallback
- [x] 2.4 Add unit tests for storage layer (mock platform APIs)

## 3. Mobile App - Identity Initialization

- [x] 3.1 Create identity initialization hook (useDeviceIdentity)
- [x] 3.2 Implement first-launch UUID v4 generation logic
- [x] 3.3 Add device registration API call on first launch
- [x] 3.4 Handle registration errors and retry logic
- [x] 3.5 Test initialization flow on fresh app install

## 4. Mobile App - Authentication Integration

- [x] 4.1 Create API client interceptor to add X-Device-ID header
- [x] 4.2 Ensure deviceId is loaded before any authenticated requests
- [x] 4.3 Add error handling for 401 responses (invalid deviceId)
- [x] 4.4 Test authenticated API calls include correct deviceId header

## 5. Testing & Validation

- [x] 5.1 Test device ID persists across app restarts
- [x] 5.2 Test SecureStore usage on iOS simulator/device
- [x] 5.3 Test AsyncStorage fallback on web platform
- [x] 5.4 Verify backend validates deviceId on protected endpoints
- [x] 5.5 Test multiple devices can register independently
