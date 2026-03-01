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
    res.status(500).json({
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
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("*")
      .ilike("invite_code", inviteCode)
      .single();

    if (roomError || !room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    // Check if room is at capacity
    const { count: memberCount, error: countError } = await supabase
      .from("room_members")
      .select("*", { count: "exact", head: true })
      .eq("room_id", room.id);

    if (countError) {
      throw countError;
    }

    if (memberCount !== null && memberCount >= room.max_members) {
      res.status(403).json({ error: "Room is at full capacity" });
      return;
    }

    // Check if device is already a member
    const { data: existingMember, error: memberCheckError } = await supabase
      .from("room_members")
      .select("*")
      .eq("device_id", deviceId)
      .eq("room_id", room.id)
      .single();

    if (existingMember) {
      res
        .status(409)
        .json({ error: "Device is already a member of this room" });
      return;
    }

    // Create membership
    const { data: membership, error: insertError } = await supabase
      .from("room_members")
      .insert({
        device_id: deviceId,
        room_id: room.id,
        score: 0,
        display_name: null,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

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
    const { data: member, error: memberError } = await supabase
      .from("room_members")
      .select("*")
      .eq("device_id", deviceId)
      .eq("room_id", roomId)
      .single();

    if (memberError || !member) {
      res.status(404).json({ error: "Not a member of this room" });
      return;
    }

    // Delete membership
    const { error: deleteError } = await supabase
      .from("room_members")
      .delete()
      .eq("device_id", deviceId)
      .eq("room_id", roomId);

    if (deleteError) {
      throw deleteError;
    }

    res.status(204).send();
  } catch (error: any) {
    console.error("Error leaving room:", error);
    res.status(500).json({ error: "Failed to leave room" });
  }
}
