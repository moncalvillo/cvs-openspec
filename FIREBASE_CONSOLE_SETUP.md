# Firebase Console Configuration - Manual Steps

## 1. Security Rules

### Location

https://console.firebase.google.com/project/count-vs/firestore/rules

### Steps

1. Open the Firebase Console link above
2. Click on "Rules" tab in Firestore Database
3. Copy the entire content from `firestore.rules` file
4. Paste it in the editor
5. Click "Publish" button

**Note**: The rules file is located at `/Users/moncalvillo/SideProjects/cvs-openspec/firestore.rules`

---

## 2. Firestore Indexes

### Collection Group Index for Members

This index is required to fix the "list rooms" endpoint (GET /api/rooms).

#### Location

https://console.firebase.google.com/project/count-vs/firestore/indexes

#### Steps

1. Open the Firebase Console link above
2. Click "Add Index" or "Create Index"
3. Configure the index:
   - **Collection ID**: Select "Collection group"
   - **Collection group ID**: Enter `members`
   - **Fields to index**:
     - Field: `device_id`
     - Order: Ascending
   - **Query scopes**: Collection group
4. Click "Create"
5. Wait for index to build (usually takes a few seconds)

**Alternative**: When you run the failing endpoint, Firestore will show an error message with a direct link to create the required index. You can click that link to auto-configure it.

---

## 3. Verification

After applying the rules and creating the index, test the following endpoints:

### Test Security Rules

```bash
cd /Users/moncalvillo/SideProjects/cvs-openspec/api
npm run dev

# In another terminal:
bash test-endpoints.sh
```

### Expected Results

- All device registration operations should work
- Room creation should succeed
- Joining rooms should work
- **GET /api/rooms** should now work (previously returned "Failed to list rooms")

---

## Troubleshooting

### If you see "PERMISSION_DENIED"

- Double-check that the rules were published correctly
- Ensure the device exists in the `devices` collection before accessing rooms

### If you see "FAILED_PRECONDITION" (Error 9)

- The index is not ready yet (wait a few more seconds)
- Or the index was not created correctly (check the index configuration)

### To verify index is active

1. Go to https://console.firebase.google.com/project/count-vs/firestore/indexes
2. Check that the `members` collection group index shows status: "Enabled"
3. If status is "Building", wait for it to complete

---

## Summary

✅ **firestore.rules** - Security rules ready to paste in Firebase Console
✅ **Index configuration** - Create `members` collection group index with `device_id` field
✅ **Test script** - Run `bash test-endpoints.sh` to verify everything works

Once these two configurations are applied, all 13 API endpoints will be fully functional.
