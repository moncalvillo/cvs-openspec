import { renderHook, act, waitFor } from "@testing-library/react-native";
import {
  useCreateRoom,
  useRoomList,
  useRoomDetails,
  useUpdateRoom,
} from "../useRooms";
import { ApiClient } from "../../api/client";

jest.mock("../../api/client");

describe("useCreateRoom", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create room successfully", async () => {
    const mockRoom = {
      id: "room-1",
      name: "Test Room",
      creator_device_id: "device-1",
      max_members: 10,
      mode: "individual" as const,
      score_edit_policy: "any" as const,
      invite_code: "ABC1234",
      created_at: new Date().toISOString(),
    };

    (ApiClient.prototype.post as jest.Mock).mockResolvedValue(mockRoom);

    const { result } = renderHook(() => useCreateRoom());

    expect(result.current.loading).toBe(false);
    expect(result.current.room).toBeNull();

    let createdRoom;
    await act(async () => {
      createdRoom = await result.current.createRoom({
        name: "Test Room",
        maxMembers: 10,
      });
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.room).toEqual(mockRoom);
    expect(createdRoom).toEqual(mockRoom);
  });

  it("should handle create room error", async () => {
    (ApiClient.prototype.post as jest.Mock).mockRejectedValue(
      new Error("Network error"),
    );

    const { result } = renderHook(() => useCreateRoom());

    await act(async () => {
      try {
        await result.current.createRoom({ name: "Test Room" });
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe("Network error");
    expect(result.current.room).toBeNull();
  });

  it("should reset state", async () => {
    const { result } = renderHook(() => useCreateRoom());

    act(() => {
      result.current.reset();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.room).toBeNull();
  });
});

describe("useRoomList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should fetch rooms on mount", async () => {
    const mockRooms = [
      {
        id: "room-1",
        name: "Room 1",
        creator_device_id: "device-1",
        invite_code: "ABC123",
        created_at: new Date().toISOString(),
      },
    ];

    (ApiClient.prototype.get as jest.Mock).mockResolvedValue(mockRooms);

    const { result } = renderHook(() => useRoomList());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.rooms).toEqual(mockRooms);
    expect(result.current.error).toBeNull();
  });

  it("should handle fetch error", async () => {
    (ApiClient.prototype.get as jest.Mock).mockRejectedValue(
      new Error("Failed to fetch"),
    );

    const { result } = renderHook(() => useRoomList());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Failed to fetch");
    expect(result.current.rooms).toEqual([]);
  });

  it("should refresh rooms", async () => {
    const mockRooms = [{ id: "room-1", name: "Room 1" }];
    (ApiClient.prototype.get as jest.Mock).mockResolvedValue(mockRooms);

    const { result } = renderHook(() => useRoomList());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.refreshing).toBe(false);
    expect(result.current.rooms).toEqual(mockRooms);
  });
});

describe("useRoomDetails", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should fetch room details", async () => {
    const mockRoom = {
      id: "room-1",
      name: "Test Room",
      creator_device_id: "device-1",
      max_members: 10,
      mode: "individual" as const,
      score_edit_policy: "any" as const,
      invite_code: "ABC1234",
      created_at: new Date().toISOString(),
    };

    (ApiClient.prototype.get as jest.Mock).mockResolvedValue(mockRoom);

    const { result } = renderHook(() => useRoomDetails("room-1"));

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.room).toEqual(mockRoom);
    expect(result.current.error).toBeNull();
  });

  it("should handle null room ID", async () => {
    const { result } = renderHook(() => useRoomDetails(null));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.room).toBeNull();
    expect(ApiClient.prototype.get).not.toHaveBeenCalled();
  });

  it("should handle fetch error", async () => {
    (ApiClient.prototype.get as jest.Mock).mockRejectedValue(
      new Error("Not found"),
    );

    const { result } = renderHook(() => useRoomDetails("room-1"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Not found");
    expect(result.current.room).toBeNull();
  });
});

describe("useUpdateRoom", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update room successfully", async () => {
    const mockRoom = {
      id: "room-1",
      name: "Updated Room",
      creator_device_id: "device-1",
      max_members: 20,
      mode: "teams" as const,
      score_edit_policy: "own" as const,
      invite_code: "ABC1234",
      created_at: new Date().toISOString(),
    };

    (ApiClient.prototype.patch as jest.Mock).mockResolvedValue(mockRoom);

    const { result } = renderHook(() => useUpdateRoom("room-1"));

    let updatedRoom;
    await act(async () => {
      updatedRoom = await result.current.updateRoom({
        name: "Updated Room",
        maxMembers: 20,
      });
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.updatedRoom).toEqual(mockRoom);
    expect(updatedRoom).toEqual(mockRoom);
  });

  it("should handle update error", async () => {
    (ApiClient.prototype.patch as jest.Mock).mockRejectedValue(
      new Error("Only creator can update"),
    );

    const { result } = renderHook(() => useUpdateRoom("room-1"));

    await act(async () => {
      try {
        await result.current.updateRoom({ name: "New Name" });
      } catch (err) {
        // Expected error
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe("Only creator can update");
    expect(result.current.updatedRoom).toBeNull();
  });

  it("should reset state", () => {
    const { result } = renderHook(() => useUpdateRoom("room-1"));

    act(() => {
      result.current.reset();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.updatedRoom).toBeNull();
  });
});
