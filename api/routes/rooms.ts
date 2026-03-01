import { Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { generateInviteCode, isValidInviteCode } from "../utils/inviteCode";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
);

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
    let inviteCode: string;
    let attempt = 0;
    let success = false;

    while (attempt < MAX_INVITE_CODE_RETRIES && !success) {
      inviteCode = generateInviteCode(7);
      attempt++;

      // Attempt to insert room
      const { data, error } = await supabase
        .from("rooms")
        .insert({
          name: name.trim(),
          creator_device_id: deviceId,
          max_members: maxMembers,
          mode,
          score_edit_policy: scoreEditPolicy,
          invite_code: inviteCode,
        })
        .select()
        .single();

      if (error) {
        // Check if it's a unique constraint violation on invite_code
        if (error.code === "23505" && error.message.includes("invite_code")) {
          // Collision detected, retry with new code
          continue;
        }
        // Other error, throw
        throw error;
      }

      // Success
      res.status(201).json(data);
      success = true;
      return;
    }

    // Failed after max retries
    res
      .status(500)
      .json({
        error: "Failed to generate unique invite code after multiple attempts",
      });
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

    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("id", roomId)
      .single();

    if (error || !data) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    res.json(data);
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

    // For now, return rooms created by this device
    // Will be enhanced with room_members join in invites change
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("creator_device_id", deviceId)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    res.json(data || []);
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
    const { data: room, error: fetchError } = await supabase
      .from("rooms")
      .select("*")
      .eq("id", roomId)
      .single();

    if (fetchError || !room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    // Check if device is creator
    if (room.creator_device_id !== deviceId) {
      res
        .status(403)
        .json({ error: "Only room creator can update room configuration" });
      return;
    }

    // Build update object from allowed fields
    const updates: any = {};
    const { name, maxMembers, mode, scoreEditPolicy } = req.body;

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
      // TODO: Add validation to prevent reducing below current member count
      // This will be implemented in invites change when room_members table exists
      updates.max_members = maxMembers;
    }

    if (mode !== undefined) {
      if (!["individual", "teams"].includes(mode)) {
        res.status(400).json({ error: "Mode must be 'individual' or 'teams'" });
        return;
      }
      updates.mode = mode;
    }

    if (scoreEditPolicy !== undefined) {
      if (!["own", "any"].includes(scoreEditPolicy)) {
        res
          .status(400)
          .json({ error: "Score edit policy must be 'own' or 'any'" });
        return;
      }
      updates.score_edit_policy = scoreEditPolicy;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: "No valid fields to update" });
      return;
    }

    // Update room
    const { data, error } = await supabase
      .from("rooms")
      .update(updates)
      .eq("id", roomId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.json(data);
  } catch (error: any) {
    console.error("Error updating room:", error);
    res.status(500).json({ error: "Failed to update room" });
  }
}
