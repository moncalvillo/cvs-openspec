import { renderHook, waitFor } from "@testing-library/react-native";
import { useDeviceIdentity } from "../useDeviceIdentity";
import { DeviceIdentityStorage } from "../../utils/DeviceIdentityStorage";
import { v4 as uuidv4 } from "uuid";

// Mock dependencies
jest.mock("../../utils/DeviceIdentityStorage");
jest.mock("uuid");

global.fetch = jest.fn();

describe("useDeviceIdentity", () => {
  const mockDeviceId = "550e8400-e29b-41d4-a716-446655440000";

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  it("should load existing device ID from storage", async () => {
    (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(
      mockDeviceId,
    );

    const { result } = renderHook(() => useDeviceIdentity());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.deviceId).toBe(mockDeviceId);
    expect(result.current.isInitialized).toBe(true);
    expect(result.current.error).toBeNull();
    expect(DeviceIdentityStorage.getDeviceId).toHaveBeenCalled();
    expect(global.fetch).not.toHaveBeenCalled(); // Should not register if already exists
  });

  it("should generate and store new device ID on first launch", async () => {
    (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(null);
    (uuidv4 as jest.Mock).mockReturnValue(mockDeviceId);
    (DeviceIdentityStorage.setDeviceId as jest.Mock).mockResolvedValue(true);
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ id: "db-id", deviceId: mockDeviceId }),
    });

    const { result } = renderHook(() => useDeviceIdentity());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(uuidv4).toHaveBeenCalled();
    expect(DeviceIdentityStorage.setDeviceId).toHaveBeenCalledWith(
      mockDeviceId,
    );
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/devices"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ deviceId: mockDeviceId }),
      }),
    );
    expect(result.current.deviceId).toBe(mockDeviceId);
    expect(result.current.isInitialized).toBe(true);
  });

  it("should handle storage failure", async () => {
    (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(null);
    (uuidv4 as jest.Mock).mockReturnValue(mockDeviceId);
    (DeviceIdentityStorage.setDeviceId as jest.Mock).mockResolvedValue(false);

    const { result } = renderHook(() => useDeviceIdentity());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.error?.message).toContain(
      "Failed to store device ID",
    );
    expect(result.current.isInitialized).toBe(false);
  });

  it("should retry registration on failure", async () => {
    (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(null);
    (uuidv4 as jest.Mock).mockReturnValue(mockDeviceId);
    (DeviceIdentityStorage.setDeviceId as jest.Mock).mockResolvedValue(true);

    // Fail first two attempts, succeed on third
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: "db-id", deviceId: mockDeviceId }),
      });

    const { result } = renderHook(() => useDeviceIdentity());

    await waitFor(
      () => {
        expect(result.current.isLoading).toBe(false);
      },
      { timeout: 10000 },
    );

    expect(global.fetch).toHaveBeenCalledTimes(3);
    expect(result.current.deviceId).toBe(mockDeviceId);
    expect(result.current.isInitialized).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it("should set error after max retries exceeded", async () => {
    (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(null);
    (uuidv4 as jest.Mock).mockReturnValue(mockDeviceId);
    (DeviceIdentityStorage.setDeviceId as jest.Mock).mockResolvedValue(true);
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 500 });

    const { result } = renderHook(() => useDeviceIdentity());

    await waitFor(
      () => {
        expect(result.current.isLoading).toBe(false);
      },
      { timeout: 15000 },
    );

    expect(global.fetch).toHaveBeenCalledTimes(4); // Initial + 3 retries
    expect(result.current.error).toBeTruthy();
    expect(result.current.error?.message).toContain(
      "Failed to register device after",
    );
    expect(result.current.isInitialized).toBe(false);
  });

  it("should handle network errors", async () => {
    (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(null);
    (uuidv4 as jest.Mock).mockReturnValue(mockDeviceId);
    (DeviceIdentityStorage.setDeviceId as jest.Mock).mockResolvedValue(true);
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useDeviceIdentity());

    await waitFor(
      () => {
        expect(result.current.isLoading).toBe(false);
      },
      { timeout: 15000 },
    );

    expect(result.current.error).toBeTruthy();
    expect(result.current.error?.message).toContain("Network error");
  });
});
