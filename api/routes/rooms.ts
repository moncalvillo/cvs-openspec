import { Request, Response } from "express";
import { roomRepository, roomMemberRepository } from "../repositories";
import { generateInviteCode, isValidInviteCode } from "../utils/inviteCode";

interface CreateRoomRequest {
  name: string;
  maxMembers?: number;
  mode?: "individual" | "teams";
  scoreEditPolicy?: "own" | "any";
}

const MAX_INVITE_CODE_RETRIES = 5;

/**
 * POST /api/rooms - Create a new room
 */
export async function createRoom(req: Request, res: Response): Promise<void> {
  try {
    const deviceId = (req as any).deviceId;
    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    const {
      name,
      maxMembers = 10,
      mode = "individual",
      scoreEditPolicy = "any",
    }: CreateRoomRequest = req.body;

    // Validation
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      res.status(400).json({ error: "Room name is required" });
      return;
    }

    if (name.length > 100) {
      res
        .status(400)
        .json({ error: "Room name must be 100 characters or less" });
      return;
    }

    if (typeof maxMembers !== "number" || maxMembers < 1 || maxMembers > 100) {
      res.status(400).json({ error: "Max members must be between 1 and 100" });
      return;
    }

    if (!["individual", "teams"].includes(mode)) {
      res.status(400).json({ error: "Mode must be 'individual' or 'teams'" });
      return;
    }

    if (!["own", "any"].includes(scoreEditPolicy)) {
      res
        .status(400)
        .json({ error: "Score edit policy must be 'own' or 'any'" });
      return;
    }

    // Generate unique invite code with retry logic
    let attempt = 0;
    let success = false;
    let createdRoom = null;

    while (attempt < MAX_INVITE_CODE_RETRIES && !success) {
      const inviteCode = generateInviteCode(7).toUpperCase(); // Normalize to uppercase
      attempt++;

      try {
        // Check if invite code already exists
        const existingRoom = await roomRepository.findByInviteCode(inviteCode);
        if (existingRoom) {
          // Collision detected, retry with new code
          continue;
        }

        // Attempt to create room
        createdRoom = await roomRepository.create({
          name: name.trim(),
          createdBy: deviceId,
          inviteCode,
          scoreEditPolicy,
          maxMembers,
        });

        success = true;
      } catch (error: any) {
        // Retry on collision
        console.error("Error creating room:", error);
      }
    }

    if (!success || !createdRoom) {
      res.status(500).json({
        error: "Failed to generate unique invite code after multiple attempts",
      });
      return;
    }

    res.status(201).json(createdRoom);
  } catch (error: any) {
    console.error("Error creating room:", error);
    res.status(500).json({ error: "Failed to create room" });
  }
}

/**
 * GET /api/rooms/:roomId - Get room details
 */
export async function getRoomById(req: Request, res: Response): Promise<void> {
  try {
    const { roomId } = req.params;
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    const room = await roomRepository.findById(roomId);

    if (!room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    res.json(room);
  } catch (error: any) {
    console.error("Error fetching room:", error);
    res.status(500).json({ error: "Failed to fetch room" });
  }
}

/**
 * GET /api/rooms - List rooms for a device
 */
export async function listRooms(req: Request, res: Response): Promise<void> {
  try {
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    const rooms = await roomRepository.findByDevice(deviceId);

    res.json(rooms || []);
  } catch (error: any) {
    console.error("Error listing rooms:", error);
    res.status(500).json({ error: "Failed to list rooms" });
  }
}

/**
 * PATCH /api/rooms/:roomId - Update room configuration
 */
export async function updateRoom(req: Request, res: Response): Promise<void> {
  try {
    const { roomId } = req.params;
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    // Fetch room to check creator
    const room = await roomRepository.findById(roomId);

    if (!room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    // Check if device is creator
    if (room.created_by !== deviceId) {
      res
        .status(403)
        .json({ error: "Only room creator can update room configuration" });
      return;
    }

    // Build update object from allowed fields
    const updates: any = {};
    const { name, maxMembers, scoreEditPolicy } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        res.status(400).json({ error: "Room name cannot be empty" });
        return;
      }
      if (name.length > 100) {
        res
          .status(400)
          .json({ error: "Room name must be 100 characters or less" });
        return;
      }
      updates.name = name.trim();
    }

    if (maxMembers !== undefined) {
      if (
        typeof maxMembers !== "number" ||
        maxMembers < 1 ||
        maxMembers > 100
      ) {
        res
          .status(400)
          .json({ error: "Max members must be between 1 and 100" });
        return;
      }
      // Check current member count
      const currentCount = await roomMemberRepository.countByRoom(roomId);
      if (maxMembers < currentCount) {
        res.status(400).json({
          error: "Cannot reduce max members below current member count",
        });
        return;
      }
      updates.maxMembers = maxMembers;
    }

    if (scoreEditPolicy !== undefined) {
      if (!["own", "any"].includes(scoreEditPolicy)) {
        res
          .status(400)
          .json({ error: "Score edit policy must be 'own' or 'any'" });
        return;
      }
      updates.scoreEditPolicy = scoreEditPolicy;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: "No valid fields to update" });
      return;
    }

    // Update room
    const updatedRoom = await roomRepository.update(roomId, updates);

    res.json(updatedRoom);
  } catch (error: any) {
    console.error("Error updating room:", error);
    res.status(500).json({ error: "Failed to update room" });
  }
}

/**
 * POST /api/rooms/join/:inviteCode - Join a room via invite code
 */
export async function joinRoom(req: Request, res: Response): Promise<void> {
  try {
    const { inviteCode } = req.params;
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    // Validate invite code format
    if (!isValidInviteCode(inviteCode)) {
      res.status(400).json({ error: "Invalid invite code format" });
      return;
    }

    // Lookup room by invite code (case-insensitive)
    const room = await roomRepository.findByInviteCode(
      inviteCode.toUpperCase(),
    );

    if (!room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    // Check if room is at capacity
    const memberCount = await roomMemberRepository.countByRoom(room.id);

    if (room.max_members && memberCount >= room.max_members) {
      res.status(403).json({ error: "Room is at full capacity" });
      return;
    }

    // Check if device is already a member
    const existingMember = await roomMemberRepository.exists(deviceId, room.id);

    if (existingMember) {
      res
        .status(409)
        .json({ error: "Device is already a member of this room" });
      return;
    }

    // Create membership
    const membership = await roomMemberRepository.create({
      deviceId,
      roomId: room.id,
      displayName: null,
    });

    // Increment member count
    await roomRepository.incrementMemberCount(room.id);

    // Return room details and membership
    res.status(201).json({
      room,
      membership,
    });
  } catch (error: any) {
    console.error("Error joining room:", error);
    res.status(500).json({ error: "Failed to join room" });
  }
}

/**
 * DELETE /api/rooms/:roomId/leave - Leave a room
 */
export async function leaveRoom(req: Request, res: Response): Promise<void> {
  try {
    const { roomId } = req.params;
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    // Check if device is a member
    const isMember = await roomMemberRepository.exists(deviceId, roomId);

    if (!isMember) {
      res.status(404).json({ error: "Not a member of this room" });
      return;
    }

    // Delete membership
    await roomMemberRepository.delete(deviceId, roomId);

    // Decrement member count
    await roomRepository.decrementMemberCount(roomId);

    res.status(204).send();
  } catch (error: any) {
    console.error("Error leaving room:", error);
    res.status(500).json({ error: "Failed to leave room" });
  }
}
