import { ApiClient } from "../client";
import { DeviceIdentityStorage } from "../../utils/DeviceIdentityStorage";

// Mock dependencies
jest.mock("../../utils/DeviceIdentityStorage");
global.fetch = jest.fn();

describe("ApiClient", () => {
  const mockDeviceId = "550e8400-e29b-41d4-a716-446655440000";
  let client: ApiClient;

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
    client = new ApiClient("http://localhost:3000");
  });

  describe("Authentication header injection", () => {
    it("should include X-Device-ID header in GET requests", async () => {
      (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(
        mockDeviceId,
      );
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ data: "test" }),
      });

      await client.get("/api/test");

      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/test",
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            "X-Device-ID": mockDeviceId,
            "Content-Type": "application/json",
          }),
        }),
      );
    });

    it("should include X-Device-ID header in POST requests", async () => {
      (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(
        mockDeviceId,
      );
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => ({ id: "123" }),
      });

      await client.post("/api/test", { name: "test" });

      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/test",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "X-Device-ID": mockDeviceId,
          }),
          body: JSON.stringify({ name: "test" }),
        }),
      );
    });

    it("should include X-Device-ID header in PATCH requests", async () => {
      (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(
        mockDeviceId,
      );
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ updated: true }),
      });

      await client.patch("/api/test/123", { name: "updated" });

      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/test/123",
        expect.objectContaining({
          method: "PATCH",
          headers: expect.objectContaining({
            "X-Device-ID": mockDeviceId,
          }),
          body: JSON.stringify({ name: "updated" }),
        }),
      );
    });

    it("should include X-Device-ID header in DELETE requests", async () => {
      (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(
        mockDeviceId,
      );
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 204,
      });

      await client.delete("/api/test/123");

      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/test/123",
        expect.objectContaining({
          method: "DELETE",
          headers: expect.objectContaining({
            "X-Device-ID": mockDeviceId,
          }),
        }),
      );
    });
  });

  describe("Device ID validation", () => {
    it("should throw error if device ID is not initialized", async () => {
      (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(null);

      await expect(client.get("/api/test")).rejects.toThrow(
        "Device ID not initialized",
      );

      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe("Error handling", () => {
    beforeEach(() => {
      (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(
        mockDeviceId,
      );
    });

    it("should handle 401 Unauthorized responses", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ error: "Device not registered" }),
      });

      await expect(client.get("/api/test")).rejects.toThrow(
        "Unauthorized: Device not registered",
      );
    });

    it("should handle 401 without error message", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({}),
      });

      await expect(client.get("/api/test")).rejects.toThrow(
        "Unauthorized: Invalid device ID",
      );
    });

    it("should propagate network errors", async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error("Network error"));

      await expect(client.get("/api/test")).rejects.toThrow("Network error");
    });

    it("should handle non-401 error responses", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: "Server error" }),
      });

      const response = await client.get("/api/test");

      expect(response.status).toBe(500);
      expect(response.ok).toBe(false);
    });
  });

  describe("Custom headers", () => {
    beforeEach(() => {
      (DeviceIdentityStorage.getDeviceId as jest.Mock).mockResolvedValue(
        mockDeviceId,
      );
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({}),
      });
    });

    it("should allow adding custom headers", async () => {
      await client.get("/api/test", {
        headers: {
          "Custom-Header": "custom-value",
        },
      });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            "X-Device-ID": mockDeviceId,
            "Custom-Header": "custom-value",
          }),
        }),
      );
    });

    it("should not allow overriding X-Device-ID header", async () => {
      const maliciousDeviceId = "malicious-id";

      await client.get("/api/test", {
        headers: {
          "X-Device-ID": maliciousDeviceId,
        },
      });

      // The stored device ID should take precedence
      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            "X-Device-ID": mockDeviceId, // Should be the stored ID, not malicious one
          }),
        }),
      );
    });
  });
});
