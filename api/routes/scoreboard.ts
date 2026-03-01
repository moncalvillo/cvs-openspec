import { Request, Response } from "express";
import { roomRepository, roomMemberRepository } from "../repositories";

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
    const isMember = await roomMemberRepository.exists(deviceId, roomId);

    if (!isMember) {
      res.status(403).json({ error: "Not a member of this room" });
      return;
    }

    // Fetch all members sorted by score descending
    const members = await roomMemberRepository.findByRoom(roomId);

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
    const room = await roomRepository.findById(roomId);

    if (!room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    // Verify authenticated device is a member
    const isAuthMember = await roomMemberRepository.exists(deviceId, roomId);

    if (!isAuthMember) {
      res.status(403).json({ error: "Not a member of this room" });
      return;
    }

    // Verify target member exists
    const targetMember = await roomMemberRepository.findByDeviceAndRoom(
      targetDeviceId,
      roomId,
    );

    if (!targetMember) {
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
    const updatedMember = await roomMemberRepository.updateScore(
      targetDeviceId,
      roomId,
      delta,
    );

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
    const updatedMember = await roomMemberRepository.update(
      targetDeviceId,
      roomId,
      {
        displayName: displayName.trim(),
      },
    );

    if (!updatedMember) {
      res.status(404).json({ error: "Member not found" });
      return;
    }

    res.json(updatedMember);
  } catch (error: any) {
    console.error("Error updating display name:", error);
    res.status(500).json({ error: "Failed to update display name" });
  }
}
