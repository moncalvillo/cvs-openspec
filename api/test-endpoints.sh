#!/bin/bash

# Test script for all API endpoints
# Run with: bash test-endpoints.sh

BASE_URL="http://localhost:3000/api"
DEVICE_ID1="550e8400-e29b-41d4-a716-446655440001"
DEVICE_ID2="550e8400-e29b-41d4-a716-446655440002"

echo "🧪 Starting API endpoint tests..."
echo ""

# Test 1: Register Device 1
echo "1️⃣  POST /api/devices - Register device 1"
curl -X POST "$BASE_URL/devices" \
  -H "Content-Type: application/json" \
  -d "{\"deviceId\":\"$DEVICE_ID1\"}" \
  -s | jq '.'
echo ""

# Test 2: Register Device 2
echo "2️⃣  POST /api/devices - Register device 2"
curl -X POST "$BASE_URL/devices" \
  -H "Content-Type: application/json" \
  -d "{\"deviceId\":\"$DEVICE_ID2\"}" \
  -s | jq '.'
echo ""

# Test 3: Create Room
echo "3️⃣  POST /api/rooms - Create room"
ROOM_RESPONSE=$(curl -X POST "$BASE_URL/rooms" \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -d '{"name":"E2E Test Room","mode":"individual","scoreEditPolicy":"any","maxMembers":10}' \
  -s)
echo "$ROOM_RESPONSE" | jq '.'
ROOM_ID=$(echo "$ROOM_RESPONSE" | jq -r '.id')
INVITE_CODE=$(echo "$ROOM_RESPONSE" | jq -r '.invite_code')
echo "Room ID: $ROOM_ID"
echo "Invite Code: $INVITE_CODE"
echo ""

# Test 4: Get Room by ID
echo "4️⃣  GET /api/rooms/:roomId - Get room details"
curl -X GET "$BASE_URL/rooms/$ROOM_ID" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -s | jq '.'
echo ""

# Test 5: List Rooms for Device
echo "5️⃣  GET /api/rooms - List rooms for device"
curl -X GET "$BASE_URL/rooms" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -s | jq '.'
echo ""

# Test 6: Update Room
echo "6️⃣  PATCH /api/rooms/:roomId - Update room"
curl -X PATCH "$BASE_URL/rooms/$ROOM_ID" \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -d '{"name":"Updated Test Room"}' \
  -s | jq '.'
echo ""

# Test 7: Join Room (Device 1 - creator)
echo "7️⃣  POST /api/rooms/join/:inviteCode - Device 1 joins own room"
curl -X POST "$BASE_URL/rooms/join/$INVITE_CODE" \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -d '{"displayName":"Player 1"}' \
  -s | jq '.'
echo ""

# Test 8: Join Room (Device 2)
echo "8️⃣  POST /api/rooms/join/:inviteCode - Device 2 joins room"
curl -X POST "$BASE_URL/rooms/join/$INVITE_CODE" \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: $DEVICE_ID2" \
  -d '{"displayName":"Player 2"}' \
  -s | jq '.'
echo ""

# Test 9: Get Scoreboard
echo "9️⃣  GET /api/rooms/:roomId/scoreboard - Get scoreboard"
curl -X GET "$BASE_URL/rooms/$ROOM_ID/scoreboard" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -s | jq '.'
echo ""

# Test 10: Update Score (Device 1 updates own score)
echo "🔟 PATCH /api/rooms/:roomId/members/:deviceId/score - Update score"
curl -X PATCH "$BASE_URL/rooms/$ROOM_ID/members/$DEVICE_ID1/score" \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -d '{"delta":5}' \
  -s | jq '.'
echo ""

# Test 11: Update Display Name
echo "1️⃣1️⃣  PATCH /api/rooms/:roomId/members/:deviceId/name - Update display name"
curl -X PATCH "$BASE_URL/rooms/$ROOM_ID/members/$DEVICE_ID1/name" \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -d '{"displayName":"Champion Player"}' \
  -s | jq '.'
echo ""

# Test 12: Get Scoreboard (after updates)
echo "1️⃣2️⃣  GET /api/rooms/:roomId/scoreboard - Get updated scoreboard"
curl -X GET "$BASE_URL/rooms/$ROOM_ID/scoreboard" \
  -H "X-Device-ID: $DEVICE_ID1" \
  -s | jq '.'
echo ""

# Test 13: Leave Room
echo "1️⃣3️⃣  DELETE /api/rooms/:roomId/leave - Device 2 leaves room"
curl -X DELETE "$BASE_URL/rooms/$ROOM_ID/leave" \
  -H "X-Device-ID: $DEVICE_ID2" \
  -s -w "\nHTTP Status: %{http_code}\n"
echo ""

echo "✅ All endpoint tests completed!"
