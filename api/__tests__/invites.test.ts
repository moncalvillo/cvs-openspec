import { describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import { v4 as uuidv4 } from "uuid";

// Mock Supabase client
jest.mock("@supabase/supabase-js");

describe("Join/Leave Room API", () => {
  let mockSupabase: any;
  const validDeviceId = uuidv4();
  const validRoomId = uuidv4();
  const inviteCode = "ABC1234";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/rooms/join/:inviteCode - Join room", () => {
    it("should join room with valid invite code", async () => {
      const mockRoom = {
        id: validRoomId,
        name: "Test Room",
        creator_device_id: uuidv4(),
        max_members: 10,
        invite_code: inviteCode,
      };

      const mockMembership = {
        device_id: validDeviceId,
        room_id: validRoomId,
        score: 0,
        display_name: null,
        joined_at: new Date().toISOString(),
      };

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "rooms") {
            return {
              select: jest.fn().mockReturnValue({
                ilike: jest.fn().mockReturnValue({
                  single: jest
                    .fn()
                    .mockResolvedValue({ data: mockRoom, error: null }),
                }),
              }),
            };
          }
          if (table === "room_members") {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest
                    .fn()
                    .mockResolvedValue({
                      data: null,
                      error: { code: "PGRST116" },
                    }),
                  head: jest.fn().mockResolvedValue({ count: 5, error: null }),
                }),
              }),
              insert: jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                  single: jest
                    .fn()
                    .mockResolvedValue({ data: mockMembership, error: null }),
                }),
              }),
            };
          }
        }),
      };

      const response = await request(app)
        .post(`/api/rooms/join/${inviteCode}`)
        .set("X-Device-ID", validDeviceId)
        .expect(201);

      expect(response.body.room).toBeDefined();
      expect(response.body.membership).toBeDefined();
      expect(response.body.membership.device_id).toBe(validDeviceId);
      expect(response.body.membership.score).toBe(0);
    });

    it("should reject invalid invite code format", async () => {
      const response = await request(app)
        .post("/api/rooms/join/INVALID0CODE")
        .set("X-Device-ID", validDeviceId)
        .expect(400);

      expect(response.body.error).toContain("Invalid invite code");
    });

    it("should return 404 for non-existent invite code", async () => {
      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            ilike: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({
                  data: null,
                  error: { message: "Not found" },
                }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .post(`/api/rooms/join/${inviteCode}`)
        .set("X-Device-ID", validDeviceId)
        .expect(404);

      expect(response.body.error).toContain("Room not found");
    });

    it("should reject join when room is at capacity", async () => {
      const mockRoom = {
        id: validRoomId,
        max_members: 10,
        invite_code: inviteCode,
      };

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "rooms") {
            return {
              select: jest.fn().mockReturnValue({
                ilike: jest.fn().mockReturnValue({
                  single: jest
                    .fn()
                    .mockResolvedValue({ data: mockRoom, error: null }),
                }),
              }),
            };
          }
          if (table === "room_members") {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  head: jest.fn().mockResolvedValue({ count: 10, error: null }),
                }),
              }),
            };
          }
        }),
      };

      const response = await request(app)
        .post(`/api/rooms/join/${inviteCode}`)
        .set("X-Device-ID", validDeviceId)
        .expect(403);

      expect(response.body.error).toContain("full capacity");
    });

    it("should reject duplicate join (already member)", async () => {
      const mockRoom = {
        id: validRoomId,
        max_members: 10,
        invite_code: inviteCode,
      };

      const mockExistingMember = {
        device_id: validDeviceId,
        room_id: validRoomId,
      };

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "rooms") {
            return {
              select: jest.fn().mockReturnValue({
                ilike: jest.fn().mockReturnValue({
                  single: jest
                    .fn()
                    .mockResolvedValue({ data: mockRoom, error: null }),
                }),
              }),
            };
          }
          if (table === "room_members") {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest
                    .fn()
                    .mockResolvedValue({
                      data: mockExistingMember,
                      error: null,
                    }),
                  head: jest.fn().mockResolvedValue({ count: 5, error: null }),
                }),
              }),
            };
          }
        }),
      };

      const response = await request(app)
        .post(`/api/rooms/join/${inviteCode}`)
        .set("X-Device-ID", validDeviceId)
        .expect(409);

      expect(response.body.error).toContain("already a member");
    });

    it("should handle case-insensitive invite code lookup", async () => {
      const mockRoom = {
        id: validRoomId,
        name: "Test Room",
        invite_code: "ABC1234",
      };

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "rooms") {
            return {
              select: jest.fn().mockReturnValue({
                ilike: jest.fn().mockReturnValue({
                  single: jest
                    .fn()
                    .mockResolvedValue({ data: mockRoom, error: null }),
                }),
              }),
            };
          }
        }),
      };

      const response = await request(app)
        .post("/api/rooms/join/abc1234") // lowercase
        .set("X-Device-ID", validDeviceId);

      // Should find room regardless of case
      expect(response.status).not.toBe(404);
    });
  });

  describe("DELETE /api/rooms/:roomId/leave - Leave room", () => {
    it("should allow member to leave room", async () => {
      const mockMember = {
        device_id: validDeviceId,
        room_id: validRoomId,
      };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({ data: mockMember, error: null }),
            }),
          }),
          delete: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              eq: jest.fn().mockResolvedValue({ error: null }),
            }),
          }),
        }),
      };

      await request(app)
        .delete(`/api/rooms/${validRoomId}/leave`)
        .set("X-Device-ID", validDeviceId)
        .expect(204);
    });

    it("should return 404 when device is not a member", async () => {
      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({
                  data: null,
                  error: { message: "Not found" },
                }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .delete(`/api/rooms/${validRoomId}/leave`)
        .set("X-Device-ID", validDeviceId)
        .expect(404);

      expect(response.body.error).toContain("Not a member");
    });
  });
});

// Mock Express app (would be imported from actual app file)
const app = {} as any;
