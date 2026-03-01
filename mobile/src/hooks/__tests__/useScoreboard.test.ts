import { renderHook, act, waitFor } from "@testing-library/react-native";
import {
  useScoreboard,
  useUpdateScore,
  useUpdateDisplayName,
} from "../useScoreboard";
import { ApiClient } from "../../api/client";

jest.mock("../../api/client");

describe("useScoreboard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should fetch scoreboard on mount", async () => {
    const mockResponse = {
      members: [
        {
          device_id: "device-1",
          display_name: "Player 1",
          score: 10,
          joined_at: new Date().toISOString(),
        },
        {
          device_id: "device-2",
          display_name: "Player 2",
          score: 5,
          joined_at: new Date().toISOString(),
        },
      ],
      currentDeviceId: "device-1",
    };

    (ApiClient.prototype.get as jest.Mock).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useScoreboard("room-1"));

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.members).toHaveLength(2);
    expect(result.current.members[0].score).toBe(10);
    expect(result.current.currentDeviceId).toBe("device-1");
    expect(result.current.error).toBeNull();
  });

  it("should handle fetch error", async () => {
    (ApiClient.prototype.get as jest.Mock).mockRejectedValue(
      new Error("Not a member"),
    );

    const { result } = renderHook(() => useScoreboard("room-1"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Not a member");
    expect(result.current.members).toEqual([]);
  });

  it("should refresh scoreboard", async () => {
    const mockResponse = {
      members: [{ device_id: "device-1", score: 10 }],
      currentDeviceId: "device-1",
    };

    (ApiClient.prototype.get as jest.Mock).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useScoreboard("room-1"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.refreshing).toBe(false);
    expect(result.current.members).toHaveLength(1);
  });

  it("should not fetch when roomId is null", async () => {
    const { result } = renderHook(() => useScoreboard(null));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(ApiClient.prototype.get).not.toHaveBeenCalled();
  });
});

describe("useUpdateScore", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update score successfully", async () => {
    const mockMember = {
      device_id: "device-1",
      display_name: "Player 1",
      score: 11,
      joined_at: new Date().toISOString(),
    };

    (ApiClient.prototype.patch as jest.Mock).mockResolvedValue(mockMember);

    const { result } = renderHook(() => useUpdateScore("room-1"));

    let updatedMember;
    await act(async () => {
      updatedMember = await result.current.updateScore("device-1", 1);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(updatedMember).toEqual(mockMember);
    expect(ApiClient.prototype.patch).toHaveBeenCalledWith(
      "/rooms/room-1/members/device-1/score",
      { delta: 1 },
    );
  });

  it("should handle policy=own error", async () => {
    (ApiClient.prototype.patch as jest.Mock).mockRejectedValue(
      new Error("This room only allows editing your own score"),
    );

    const { result } = renderHook(() => useUpdateScore("room-1"));

    await act(async () => {
      try {
        await result.current.updateScore("device-2", 1);
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toContain("own score");
  });

  it("should handle negative delta", async () => {
    const mockMember = {
      device_id: "device-1",
      score: 9,
      joined_at: new Date().toISOString(),
    };

    (ApiClient.prototype.patch as jest.Mock).mockResolvedValue(mockMember);

    const { result } = renderHook(() => useUpdateScore("room-1"));

    await act(async () => {
      await result.current.updateScore("device-1", -1);
    });

    expect(ApiClient.prototype.patch).toHaveBeenCalledWith(
      "/rooms/room-1/members/device-1/score",
      { delta: -1 },
    );
  });

  it("should reset state", () => {
    const { result } = renderHook(() => useUpdateScore("room-1"));

    act(() => {
      result.current.reset();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });
});

describe("useUpdateDisplayName", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update display name successfully", async () => {
    const mockMember = {
      device_id: "device-1",
      display_name: "New Name",
      score: 10,
      joined_at: new Date().toISOString(),
    };

    (ApiClient.prototype.patch as jest.Mock).mockResolvedValue(mockMember);

    const { result } = renderHook(() => useUpdateDisplayName("room-1"));

    let updatedMember;
    await act(async () => {
      updatedMember = await result.current.updateDisplayName(
        "device-1",
        "New Name",
      );
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(updatedMember).toEqual(mockMember);
    expect(ApiClient.prototype.patch).toHaveBeenCalledWith(
      "/rooms/room-1/members/device-1/name",
      { displayName: "New Name" },
    );
  });

  it("should handle update error", async () => {
    (ApiClient.prototype.patch as jest.Mock).mockRejectedValue(
      new Error("Display name must be 1-50 characters"),
    );

    const { result } = renderHook(() => useUpdateDisplayName("room-1"));

    await act(async () => {
      try {
        await result.current.updateDisplayName("device-1", "");
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toContain("1-50 characters");
  });

  it("should reset state", () => {
    const { result } = renderHook(() => useUpdateDisplayName("room-1"));

    act(() => {
      result.current.reset();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });
});
