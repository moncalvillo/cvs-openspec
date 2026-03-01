import { useState, useEffect, useCallback } from "react";
import { ApiClient } from "../api/client";

export interface ScoreboardMember {
  device_id: string;
  display_name: string | null;
  score: number;
  joined_at: string;
}

interface ScoreboardResponse {
  members: ScoreboardMember[];
  currentDeviceId: string;
}

/**
 * Hook for fetching scoreboard data
 */
export function useScoreboard(roomId: string | null) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [members, setMembers] = useState<ScoreboardMember[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchScoreboard = useCallback(
    async (isRefresh = false) => {
      if (!roomId) {
        setLoading(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const apiClient = new ApiClient();
        const response = await apiClient.get<ScoreboardResponse>(
          `/rooms/${roomId}/scoreboard`,
        );
        setMembers(response.members);
        setCurrentDeviceId(response.currentDeviceId);
      } catch (err: any) {
        const errorMessage = err.message || "Failed to fetch scoreboard";
        setError(errorMessage);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [roomId],
  );

  useEffect(() => {
    fetchScoreboard();
  }, [fetchScoreboard]);

  const refresh = useCallback(() => {
    return fetchScoreboard(true);
  }, [fetchScoreboard]);

  return {
    members,
    currentDeviceId,
    loading,
    refreshing,
    error,
    refresh,
  };
}

/**
 * Hook for updating member scores
 */
export function useUpdateScore(roomId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateScore = useCallback(
    async (targetDeviceId: string, delta: number) => {
      setLoading(true);
      setError(null);

      try {
        const apiClient = new ApiClient();
        const response = await apiClient.patch<ScoreboardMember>(
          `/rooms/${roomId}/members/${targetDeviceId}/score`,
          { delta },
        );
        return response;
      } catch (err: any) {
        let errorMessage = "Failed to update score";

        if (err.message?.includes("own score")) {
          errorMessage = "You can only edit your own score in this room";
        } else if (err.message) {
          errorMessage = err.message;
        }

        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [roomId],
  );

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
  }, []);

  return {
    updateScore,
    loading,
    error,
    reset,
  };
}

/**
 * Hook for updating display name
 */
export function useUpdateDisplayName(roomId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateDisplayName = useCallback(
    async (deviceId: string, displayName: string) => {
      setLoading(true);
      setError(null);

      try {
        const apiClient = new ApiClient();
        const response = await apiClient.patch<ScoreboardMember>(
          `/rooms/${roomId}/members/${deviceId}/name`,
          { displayName },
        );
        return response;
      } catch (err: any) {
        const errorMessage = err.message || "Failed to update display name";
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
  }, []);

  return {
    updateDisplayName,
    loading,
    error,
    reset,
  };
}
