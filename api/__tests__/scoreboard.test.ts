import { describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import { v4 as uuidv4 } from "uuid";
import app from "../index";

// Mock Supabase client
jest.mock("@supabase/supabase-js");

describe("Scoreboard API", () => {
  let mockSupabase: any;
  const deviceId = uuidv4();
  const otherDeviceId = uuidv4();
  const roomId = uuidv4();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/rooms/:roomId/scoreboard", () => {
    it("should return scoreboard for room member", async () => {
      const mockMembers = [
        {
          device_id: deviceId,
          display_name: "Player 1",
          score: 10,
          joined_at: new Date().toISOString(),
        },
        {
          device_id: otherDeviceId,
          display_name: "Player 2",
          score: 5,
          joined_at: new Date().toISOString(),
        },
      ];

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "room_members") {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: mockMembers[0],
                    error: null,
                  }),
                  order: jest.fn().mockReturnValue({
                    order: jest.fn().mockResolvedValue({
                      data: mockMembers,
                      error: null,
                    }),
                  }),
                }),
              }),
            };
          }
        }),
      };

      const response = await request(app)
        .get(`/api/rooms/${roomId}/scoreboard`)
        .set("X-Device-ID", deviceId)
        .expect(200);

      expect(response.body.members).toHaveLength(2);
      expect(response.body.members[0].score).toBe(10);
      expect(response.body.currentDeviceId).toBe(deviceId);
    });

    it("should reject non-members", async () => {
      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: null,
                error: { message: "Not found" },
              }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .get(`/api/rooms/${roomId}/scoreboard`)
        .set("X-Device-ID", deviceId)
        .expect(403);

      expect(response.body.error).toContain("Not a member");
    });
  });

  describe("PATCH /api/rooms/:roomId/members/:targetDeviceId/score", () => {
    it("should update score with valid delta (policy=any)", async () => {
      const mockRoom = {
        id: roomId,
        score_edit_policy: "any",
      };

      const mockMember = {
        device_id: deviceId,
        room_id: roomId,
        score: 10,
      };

      const mockTargetMember = {
        device_id: otherDeviceId,
        room_id: roomId,
        score: 5,
      };

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "rooms") {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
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
                  single: jest.fn().mockImplementation(async () => {
                    // First call returns auth member, second returns target
                    return {
                      data:
                        mockSupabase.callCount === 0
                          ? mockMember
                          : mockTargetMember,
                      error: null,
                    };
                  }),
                }),
              }),
              update: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  select: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({
                      data: { ...mockTargetMember, score: 6 },
                      error: null,
                    }),
                  }),
                }),
              }),
            };
          }
        }),
        callCount: 0,
      };

      const response = await request(app)
        .patch(`/api/rooms/${roomId}/members/${otherDeviceId}/score`)
        .set("X-Device-ID", deviceId)
        .send({ delta: 1 })
        .expect(200);

      expect(response.body.score).toBe(6);
    });

    it("should reject non-integer delta", async () => {
      const response = await request(app)
        .patch(`/api/rooms/${roomId}/members/${deviceId}/score`)
        .set("X-Device-ID", deviceId)
        .send({ delta: 1.5 })
        .expect(400);

      expect(response.body.error).toContain("integer");
    });

    it("should enforce policy=own (reject editing others)", async () => {
      const mockRoom = {
        id: roomId,
        score_edit_policy: "own",
      };

      const mockMember = {
        device_id: deviceId,
        room_id: roomId,
      };

      const mockTargetMember = {
        device_id: otherDeviceId,
        room_id: roomId,
        score: 5,
      };

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "rooms") {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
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
                  single: jest.fn().mockImplementation(async () => {
                    return {
                      data:
                        mockSupabase.callCount === 0
                          ? mockMember
                          : mockTargetMember,
                      error: null,
                    };
                  }),
                }),
              }),
            };
          }
        }),
        callCount: 0,
      };

      const response = await request(app)
        .patch(`/api/rooms/${roomId}/members/${otherDeviceId}/score`)
        .set("X-Device-ID", deviceId)
        .send({ delta: 1 })
        .expect(403);

      expect(response.body.error).toContain("own score");
    });

    it("should allow editing own score (policy=own)", async () => {
      const mockRoom = {
        id: roomId,
        score_edit_policy: "own",
      };

      const mockMember = {
        device_id: deviceId,
        room_id: roomId,
        score: 10,
      };

      mockSupabase = {
        from: jest.fn().mockImplementation((table) => {
          if (table === "rooms") {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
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
                    .mockResolvedValue({ data: mockMember, error: null }),
                }),
              }),
              update: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  select: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({
                      data: { ...mockMember, score: 11 },
                      error: null,
                    }),
                  }),
                }),
              }),
            };
          }
        }),
      };

      const response = await request(app)
        .patch(`/api/rooms/${roomId}/members/${deviceId}/score`)
        .set("X-Device-ID", deviceId)
        .send({ delta: 1 })
        .expect(200);

      expect(response.body.score).toBe(11);
    });
  });

  describe("PATCH /api/rooms/:roomId/members/:targetDeviceId/name", () => {
    it("should update display name", async () => {
      const mockMember = {
        device_id: deviceId,
        room_id: roomId,
        display_name: "Old Name",
      };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          update: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              select: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { ...mockMember, display_name: "New Name" },
                  error: null,
                }),
              }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .patch(`/api/rooms/${roomId}/members/${deviceId}/name`)
        .set("X-Device-ID", deviceId)
        .send({ displayName: "New Name" })
        .expect(200);

      expect(response.body.display_name).toBe("New Name");
    });

    it("should reject editing other's display name", async () => {
      const response = await request(app)
        .patch(`/api/rooms/${roomId}/members/${otherDeviceId}/name`)
        .set("X-Device-ID", deviceId)
        .send({ displayName: "Hacked Name" })
        .expect(403);

      expect(response.body.error).toContain("own display name");
    });

    it("should reject invalid display names", async () => {
      const response = await request(app)
        .patch(`/api/rooms/${roomId}/members/${deviceId}/name`)
        .set("X-Device-ID", deviceId)
        .send({ displayName: "" })
        .expect(400);

      expect(response.body.error).toContain("1-50 characters");
    });
  });
});
