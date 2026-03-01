import { Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
);

interface ScoreboardMember {
  device_id: string;
  display_name: string | null;
  score: number;
  joined_at: string;
}

/**
 * GET /api/rooms/:roomId/scoreboard - Get scoreboard for a room
 */
export async function getScoreboard(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { roomId } = req.params;
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    // Verify device is a member of the room
    const { data: membership, error: memberError } = await supabase
      .from("room_members")
      .select("*")
      .eq("device_id", deviceId)
      .eq("room_id", roomId)
      .single();

    if (memberError || !membership) {
      res.status(403).json({ error: "Not a member of this room" });
      return;
    }

    // Fetch all members sorted by score descending
    const { data: members, error: membersError } = await supabase
      .from("room_members")
      .select("device_id, display_name, score, joined_at")
      .eq("room_id", roomId)
      .order("score", { ascending: false })
      .order("joined_at", { ascending: true }); // Tie-breaker: earlier join wins

    if (membersError) {
      throw membersError;
    }

    res.json({
      members: members || [],
      currentDeviceId: deviceId,
    });
  } catch (error: any) {
    console.error("Error fetching scoreboard:", error);
    res.status(500).json({ error: "Failed to fetch scoreboard" });
  }
}

/**
 * PATCH /api/rooms/:roomId/members/:targetDeviceId/score - Update member score
 */
export async function updateScore(req: Request, res: Response): Promise<void> {
  try {
    const { roomId, targetDeviceId } = req.params;
    const { delta } = req.body;
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    // Validate delta
    if (typeof delta !== "number" || !Number.isInteger(delta)) {
      res.status(400).json({ error: "Delta must be an integer" });
      return;
    }

    // Fetch room to check score edit policy
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("*")
      .eq("id", roomId)
      .single();

    if (roomError || !room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    // Verify authenticated device is a member
    const { data: authMember, error: authMemberError } = await supabase
      .from("room_members")
      .select("*")
      .eq("device_id", deviceId)
      .eq("room_id", roomId)
      .single();

    if (authMemberError || !authMember) {
      res.status(403).json({ error: "Not a member of this room" });
      return;
    }

    // Verify target member exists
    const { data: targetMember, error: targetError } = await supabase
      .from("room_members")
      .select("*")
      .eq("device_id", targetDeviceId)
      .eq("room_id", roomId)
      .single();

    if (targetError || !targetMember) {
      res.status(404).json({ error: "Target member not found" });
      return;
    }

    // Enforce score edit policy
    if (room.score_edit_policy === "own" && deviceId !== targetDeviceId) {
      res.status(403).json({
        error: "This room only allows editing your own score",
      });
      return;
    }

    // Update score atomically
    const newScore = targetMember.score + delta;

    const { data: updatedMember, error: updateError } = await supabase
      .from("room_members")
      .update({ score: newScore })
      .eq("device_id", targetDeviceId)
      .eq("room_id", roomId)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    res.json(updatedMember);
  } catch (error: any) {
    console.error("Error updating score:", error);
    res.status(500).json({ error: "Failed to update score" });
  }
}

/**
 * PATCH /api/rooms/:roomId/members/:targetDeviceId/name - Update display name
 */
export async function updateDisplayName(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { roomId, targetDeviceId } = req.params;
    const { displayName } = req.body;
    const deviceId = (req as any).deviceId;

    if (!deviceId) {
      res.status(401).json({ error: "Device ID required" });
      return;
    }

    // Validate displayName
    if (
      typeof displayName !== "string" ||
      displayName.trim().length === 0 ||
      displayName.length > 50
    ) {
      res.status(400).json({ error: "Display name must be 1-50 characters" });
      return;
    }

    // Verify authenticated device is updating their own name
    if (deviceId !== targetDeviceId) {
      res.status(403).json({ error: "Can only update your own display name" });
      return;
    }

    // Update display name
    const { data: updatedMember, error: updateError } = await supabase
      .from("room_members")
      .update({ display_name: displayName.trim() })
      .eq("device_id", targetDeviceId)
      .eq("room_id", roomId)
      .select()
      .single();

    if (updateError || !updatedMember) {
      res.status(404).json({ error: "Member not found" });
      return;
    }

    res.json(updatedMember);
  } catch (error: any) {
    console.error("Error updating display name:", error);
    res.status(500).json({ error: "Failed to update display name" });
  }
}
