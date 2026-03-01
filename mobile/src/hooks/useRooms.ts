import { useState, useEffect, useCallback } from "react";
import { ApiClient } from "../api/client";

export interface Room {
  id: string;
  name: string;
  creator_device_id: string;
  max_members: number;
  mode: "individual" | "teams";
  score_edit_policy: "own" | "any";
  invite_code: string;
  created_at: string;
}

interface CreateRoomParams {
  name: string;
  maxMembers?: number;
  mode?: "individual" | "teams";
  scoreEditPolicy?: "own" | "any";
}

interface UpdateRoomParams {
  name?: string;
  maxMembers?: number;
  mode?: "individual" | "teams";
  scoreEditPolicy?: "own" | "any";
}

/**
 * Hook for creating a new room
 */
export function useCreateRoom() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [room, setRoom] = useState<Room | null>(null);

  const createRoom = useCallback(async (params: CreateRoomParams) => {
    setLoading(true);
    setError(null);
    setRoom(null);

    try {
      const apiClient = new ApiClient();
      const response = (await apiClient.post("/rooms", params)) as Room;
      setRoom(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.message || "Failed to create room";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setRoom(null);
  }, []);

  return {
    createRoom,
    loading,
    error,
    room,
    reset,
  };
}

/**
 * Hook for fetching a list of rooms
 */
export function useRoomList() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRooms = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const apiClient = new ApiClient();
      const response = await apiClient.get<Room[]>("/rooms");
      setRooms(response);
    } catch (err: any) {
      const errorMessage = err.message || "Failed to fetch rooms";
      setError(errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const refresh = useCallback(() => {
    return fetchRooms(true);
  }, [fetchRooms]);

  return {
    rooms,
    loading,
    refreshing,
    error,
    refresh,
  };
}

/**
 * Hook for fetching room details by ID
 */
export function useRoomDetails(roomId: string | null) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [room, setRoom] = useState<Room | null>(null);

  const fetchRoom = useCallback(async () => {
    if (!roomId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const apiClient = new ApiClient();
      const response = await apiClient.get<Room>(`/rooms/${roomId}`);
      setRoom(response);
    } catch (err: any) {
      const errorMessage = err.message || "Failed to fetch room details";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    fetchRoom();
  }, [fetchRoom]);

  const refresh = useCallback(() => {
    return fetchRoom();
  }, [fetchRoom]);

  return {
    room,
    loading,
    error,
    refresh,
  };
}

/**
 * Hook for updating room configuration
 */
export function useUpdateRoom(roomId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedRoom, setUpdatedRoom] = useState<Room | null>(null);

  const updateRoom = useCallback(
    async (updates: UpdateRoomParams) => {
      setLoading(true);
      setError(null);
      setUpdatedRoom(null);

      try {
        const apiClient = new ApiClient();
        const response = await apiClient.patch<Room>(
          `/rooms/${roomId}`,
          updates,
        );
        setUpdatedRoom(response);
        return response;
      } catch (err: any) {
        const errorMessage = err.message || "Failed to update room";
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [roomId],
  );

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setUpdatedRoom(null);
  }, []);

  return {
    updateRoom,
    loading,
    error,
    updatedRoom,
    reset,
  };
}
