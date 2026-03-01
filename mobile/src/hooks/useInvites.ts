import { useState, useCallback } from "react";
import { ApiClient } from "../api/client";
import { Room } from "./useRooms";

interface Membership {
  device_id: string;
  room_id: string;
  joined_at: string;
  display_name: string | null;
  score: number;
}

interface JoinRoomResponse {
  room: Room;
  membership: Membership;
}

/**
 * Hook for joining a room via invite code
 */
export function useJoinRoom() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JoinRoomResponse | null>(null);

  const joinRoom = useCallback(async (inviteCode: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    // Validate invite code format (6-12 chars, base58 characters)
    const base58Regex =
      /^[123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz]{4,12}$/;
    if (!base58Regex.test(inviteCode)) {
      setError("Invalid invite code format");
      setLoading(false);
      throw new Error("Invalid invite code format");
    }

    try {
      const apiClient = new ApiClient();
      const response = await apiClient.post<JoinRoomResponse>(
        `/rooms/join/${inviteCode}`,
        {},
      );
      setResult(response);
      return response;
    } catch (err: any) {
      let errorMessage = "Failed to join room";

      if (err.message) {
        errorMessage = err.message;
      }

      // Handle specific error cases
      if (err.message?.includes("not found")) {
        errorMessage = "Room not found. Please check the invite code.";
      } else if (err.message?.includes("full capacity")) {
        errorMessage = "This room is full and cannot accept new members.";
      } else if (err.message?.includes("already a member")) {
        errorMessage = "You are already a member of this room.";
      }

      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setResult(null);
  }, []);

  return {
    joinRoom,
    loading,
    error,
    result,
    reset,
  };
}

/**
 * Hook for leaving a room
 */
export function useLeaveRoom() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const leaveRoom = useCallback(async (roomId: string) => {
    setLoading(true);
    setError(null);

    try {
      const apiClient = new ApiClient();
      await apiClient.delete(`/rooms/${roomId}/leave`);
    } catch (err: any) {
      const errorMessage = err.message || "Failed to leave room";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
  }, []);

  return {
    leaveRoom,
    loading,
    error,
    reset,
  };
}
