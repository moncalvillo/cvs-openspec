import { renderHook, act, waitFor } from "@testing-library/react-native";
import { useJoinRoom, useLeaveRoom } from "../useInvites";
import { ApiClient } from "../../api/client";

jest.mock("../../api/client");

describe("useJoinRoom", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should join room successfully with valid invite code", async () => {
    const mockResponse = {
      room: {
        id: "room-1",
        name: "Test Room",
        invite_code: "ABC1234",
        max_members: 10,
      },
      membership: {
        device_id: "device-1",
        room_id: "room-1",
        score: 0,
        display_name: null,
        joined_at: new Date().toISOString(),
      },
    };

    (ApiClient.prototype.post as jest.Mock).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useJoinRoom());

    expect(result.current.loading).toBe(false);
    expect(result.current.result).toBeNull();

    let joinResult;
    await act(async () => {
      joinResult = await result.current.joinRoom("ABC1234");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.result).toEqual(mockResponse);
    expect(joinResult).toEqual(mockResponse);
  });

  it("should reject invalid invite code format", async () => {
    const { result } = renderHook(() => useJoinRoom());

    await act(async () => {
      try {
        await result.current.joinRoom("INVALID0CODE"); // contains 0
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe("Invalid invite code format");
    expect(result.current.result).toBeNull();
  });

  it("should handle room not found error", async () => {
    (ApiClient.prototype.post as jest.Mock).mockRejectedValue(
      new Error("Room not found"),
    );

    const { result } = renderHook(() => useJoinRoom());

    await act(async () => {
      try {
        await result.current.joinRoom("ABCD123");
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toContain("not found");
    expect(result.current.result).toBeNull();
  });

  it("should handle room at capacity error", async () => {
    (ApiClient.prototype.post as jest.Mock).mockRejectedValue(
      new Error("Room is at full capacity"),
    );

    const { result } = renderHook(() => useJoinRoom());

    await act(async () => {
      try {
        await result.current.joinRoom("ABC1234");
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toContain("full");
    expect(result.current.result).toBeNull();
  });

  it("should handle already member error", async () => {
    (ApiClient.prototype.post as jest.Mock).mockRejectedValue(
      new Error("Device is already a member of this room"),
    );

    const { result } = renderHook(() => useJoinRoom());

    await act(async () => {
      try {
        await result.current.joinRoom("ABC1234");
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toContain("already a member");
    expect(result.current.result).toBeNull();
  });

  it("should accept valid base58 codes of different lengths", async () => {
    const mockResponse = {
      room: { id: "room-1", name: "Test" },
      membership: { device_id: "device-1", room_id: "room-1" },
    };

    (ApiClient.prototype.post as jest.Mock).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useJoinRoom());

    // Test 4 character code
    await act(async () => {
      await result.current.joinRoom("ABCD");
    });
    expect(result.current.error).toBeNull();

    // Test 12 character code
    await act(async () => {
      await result.current.joinRoom("ABCDEFGHIJKL");
    });
    expect(result.current.error).toBeNull();
  });

  it("should reset state", () => {
    const { result } = renderHook(() => useJoinRoom());

    act(() => {
      result.current.reset();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.result).toBeNull();
  });
});

describe("useLeaveRoom", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should leave room successfully", async () => {
    (ApiClient.prototype.delete as jest.Mock).mockResolvedValue(undefined);

    const { result } = renderHook(() => useLeaveRoom());

    expect(result.current.loading).toBe(false);

    await act(async () => {
      await result.current.leaveRoom("room-1");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(ApiClient.prototype.delete).toHaveBeenCalledWith(
      "/rooms/room-1/leave",
    );
  });

  it("should handle leave room error", async () => {
    (ApiClient.prototype.delete as jest.Mock).mockRejectedValue(
      new Error("Not a member of this room"),
    );

    const { result } = renderHook(() => useLeaveRoom());

    await act(async () => {
      try {
        await result.current.leaveRoom("room-1");
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe("Not a member of this room");
  });

  it("should reset state", () => {
    const { result } = renderHook(() => useLeaveRoom());

    act(() => {
      result.current.reset();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });
});
