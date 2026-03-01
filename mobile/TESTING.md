# Testing & Validation Guide for Device Identity

This document outlines the testing and validation procedures for the device identity system.

## 5.1 Test device ID persists across app restarts

### Manual Test Steps:

1. Launch the app for the first time on a fresh device/simulator
2. Verify device ID is generated (check logs or debug panel)
3. Note the device ID value
4. Close the app completely (force quit)
5. Relaunch the app
6. Verify the same device ID is loaded from storage

### Expected Behavior:

- Device ID should remain consistent across app restarts
- No new device ID should be generated on subsequent launches
- Storage should successfully retrieve the device ID

### Automated Test:

```typescript
// See mobile/src/utils/__tests__/DeviceIdentityStorage.test.ts
// Tests for getDeviceId and setDeviceId persistence
```

## 5.2 Test SecureStore usage on iOS simulator/device

### Manual Test Steps (iOS):

1. Run app on iOS simulator or physical device
2. Enable verbose logging for storage operations
3. Check logs confirm "Device ID stored in SecureStore"
4. Reinstall the app (but don't delete from device)
5. On some iOS versions, device ID may persist in Keychain

### Expected Behavior:

- iOS should use SecureStore (Keychain) for storage
- Logs should confirm SecureStore is being used
- Device ID should be encrypted in Keychain

### Debug Commands:

```bash
# Run on iOS simulator
cd mobile && npm run ios

# Check logs for SecureStore confirmation
# Look for: "Device ID stored in SecureStore"
```

## 5.3 Test AsyncStorage fallback on web platform

### Manual Test Steps (Web):

1. Run app on web platform: `npm run web`
2. Check browser console for storage logs
3. Verify logs show "Device ID stored in AsyncStorage (fallback)"
4. Inspect browser LocalStorage/IndexedDB
5. Confirm device ID is stored

### Expected Behavior:

- Web platform should use AsyncStorage (not SecureStore)
- Logs should confirm AsyncStorage fallback
- Device ID should be visible in browser dev tools

### Debug Commands:

```bash
# Run on web
cd mobile && npm run web

# In browser console:
localStorage.getItem('device_id')
```

## 5.4 Verify backend validates deviceId on protected endpoints

### Test Setup:

Create a test protected endpoint that requires device authentication:

```typescript
// In api/routes/test.ts
import { Router } from "express";
import { validateDeviceId } from "../middleware/auth";

const router = Router();

router.get("/protected", validateDeviceId, (req, res) => {
  res.json({
    message: "Success",
    deviceId: req.deviceId,
  });
});

export default router;
```

### Manual Test Steps:

1. Start the backend server
2. Register a device and note the device ID
3. Test valid request:

   ```bash
   curl -H "X-Device-ID: <valid-device-id>" \
        http://localhost:3000/api/protected
   ```

   Expected: 200 OK with device ID

4. Test missing header:

   ```bash
   curl http://localhost:3000/api/protected
   ```

   Expected: 401 Unauthorized "X-Device-ID header is required"

5. Test invalid device ID:

   ```bash
   curl -H "X-Device-ID: invalid-uuid" \
        http://localhost:3000/api/protected
   ```

   Expected: 401 Unauthorized "Invalid device ID format"

6. Test unregistered device ID:
   ```bash
   curl -H "X-Device-ID: 550e8400-e29b-41d4-a716-446655440099" \
        http://localhost:3000/api/protected
   ```
   Expected: 401 Unauthorized "Device not registered"

### Automated Tests:

See `api/__tests__/devices.test.ts` for comprehensive middleware tests.

## 5.5 Test multiple devices can register independently

### Manual Test Steps:

1. Clear app data on Device/Simulator A
2. Launch app - note Device ID A
3. Clear app data on Device/Simulator B
4. Launch app - note Device ID B
5. Verify both devices have different IDs
6. Check backend database has two device records

### Expected Behavior:

- Each device generates unique device ID
- Both devices can register successfully
- Backend stores separate records for each device
- No UUID collisions occur

### Automated Test Approach:

```typescript
// Multiple concurrent registrations
const devices = await Promise.all([
  registerDevice(uuidv4()),
  registerDevice(uuidv4()),
  registerDevice(uuidv4()),
]);

// Verify all unique
const deviceIds = devices.map((d) => d.deviceId);
expect(new Set(deviceIds).size).toBe(3);
```

### Database Verification:

```sql
-- Query devices table
SELECT device_id, created_at FROM devices ORDER BY created_at DESC LIMIT 10;

-- Verify no duplicate device_ids
SELECT device_id, COUNT(*) as count
FROM devices
GROUP BY device_id
HAVING COUNT(*) > 1;
```

## Additional Integration Tests

### End-to-End Flow Test:

1. Fresh app install
2. Device ID generated and stored
3. Device registered with backend
4. Authenticated API call succeeds
5. App restart loads same device ID
6. Authenticated API call still succeeds

### Performance Test:

- Device ID retrieval should be < 50ms
- Registration should complete in < 2s (with retries)
- Storage operations should not block UI thread

### Error Recovery Test:

1. Simulate network failure during registration
2. Verify retry logic attempts 3 times
3. Verify graceful error handling
4. Verify device ID is still stored locally for next attempt

## Success Criteria

All tests pass when:

- ✅ Device ID persists across restarts
- ✅ SecureStore used on iOS/Android
- ✅ AsyncStorage fallback works on web
- ✅ Backend validates device IDs correctly
- ✅ Multiple devices register independently
- ✅ No UUID collisions
- ✅ Error handling is graceful
- ✅ Performance meets targets
