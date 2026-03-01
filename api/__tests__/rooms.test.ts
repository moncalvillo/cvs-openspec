import { describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import { v4 as uuidv4 } from "uuid";

// Mock Supabase client
jest.mock("@supabase/supabase-js");

describe("Rooms API", () => {
  let mockSupabase: any;
  const validDeviceId = uuidv4();
  const validRoomId = uuidv4();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/rooms - Create room", () => {
    it("should create room with valid data", async () => {
      const mockRoom = {
        id: validRoomId,
        name: "Test Room",
        creator_device_id: validDeviceId,
        max_members: 10,
        mode: "individual",
        score_edit_policy: "any",
        invite_code: "ABC1234",
        created_at: new Date().toISOString(),
      };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          insert: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({ data: mockRoom, error: null }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .post("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .send({
          name: "Test Room",
          maxMembers: 10,
          mode: "individual",
          scoreEditPolicy: "any",
        })
        .expect(201);

      expect(response.body.name).toBe("Test Room");
      expect(response.body.invite_code).toBeDefined();
      expect(response.body.invite_code.length).toBeGreaterThanOrEqual(6);
    });

    it("should reject empty room name", async () => {
      const response = await request(app)
        .post("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .send({
          name: "",
        })
        .expect(400);

      expect(response.body.error).toContain("name is required");
    });

    it("should reject name longer than 100 characters", async () => {
      const response = await request(app)
        .post("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .send({
          name: "A".repeat(101),
        })
        .expect(400);

      expect(response.body.error).toContain("100 characters");
    });

    it("should reject invalid maxMembers", async () => {
      const response = await request(app)
        .post("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .send({
          name: "Test Room",
          maxMembers: 0,
        })
        .expect(400);

      expect(response.body.error).toContain("Max members");
    });

    it("should reject invalid mode", async () => {
      const response = await request(app)
        .post("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .send({
          name: "Test Room",
          mode: "invalid",
        })
        .expect(400);

      expect(response.body.error).toContain("Mode must be");
    });

    it("should use default values when optional fields omitted", async () => {
      const mockRoom = {
        id: validRoomId,
        name: "Minimal Room",
        creator_device_id: validDeviceId,
        max_members: 10,
        mode: "individual",
        score_edit_policy: "any",
        invite_code: "XYZ7890",
        created_at: new Date().toISOString(),
      };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          insert: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({ data: mockRoom, error: null }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .post("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .send({
          name: "Minimal Room",
        })
        .expect(201);

      expect(response.body.max_members).toBe(10);
      expect(response.body.mode).toBe("individual");
      expect(response.body.score_edit_policy).toBe("any");
    });
  });

  describe("GET /api/rooms/:roomId - Get room", () => {
    it("should return room details for valid room ID", async () => {
      const mockRoom = {
        id: validRoomId,
        name: "Test Room",
        creator_device_id: validDeviceId,
        max_members: 10,
        mode: "individual",
        score_edit_policy: "any",
        invite_code: "ABC1234",
        created_at: new Date().toISOString(),
      };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({ data: mockRoom, error: null }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .get(`/api/rooms/${validRoomId}`)
        .set("X-Device-ID", validDeviceId)
        .expect(200);

      expect(response.body.id).toBe(validRoomId);
      expect(response.body.name).toBe("Test Room");
    });

    it("should return 404 for non-existent room", async () => {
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
        .get(`/api/rooms/${uuidv4()}`)
        .set("X-Device-ID", validDeviceId)
        .expect(404);

      expect(response.body.error).toContain("not found");
    });
  });

  describe("GET /api/rooms - List rooms", () => {
    it("should list rooms created by device", async () => {
      const mockRooms = [
        {
          id: validRoomId,
          name: "Room 1",
          creator_device_id: validDeviceId,
          invite_code: "ABC123",
          created_at: new Date().toISOString(),
        },
        {
          id: uuidv4(),
          name: "Room 2",
          creator_device_id: validDeviceId,
          invite_code: "XYZ789",
          created_at: new Date().toISOString(),
        },
      ];

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest
                .fn()
                .mockResolvedValue({ data: mockRooms, error: null }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .get("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
    });

    it("should return empty array when no rooms exist", async () => {
      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .get("/api/rooms")
        .set("X-Device-ID", validDeviceId)
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe("PATCH /api/rooms/:roomId - Update room", () => {
    it("should allow creator to update room name", async () => {
      const mockRoom = {
        id: validRoomId,
        name: "Original Name",
        creator_device_id: validDeviceId,
        max_members: 10,
      };

      const updatedRoom = { ...mockRoom, name: "Updated Name" };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({ data: mockRoom, error: null }),
            }),
          }),
          update: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              select: jest.fn().mockReturnValue({
                single: jest
                  .fn()
                  .mockResolvedValue({ data: updatedRoom, error: null }),
              }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .patch(`/api/rooms/${validRoomId}`)
        .set("X-Device-ID", validDeviceId)
        .send({ name: "Updated Name" })
        .expect(200);

      expect(response.body.name).toBe("Updated Name");
    });

    it("should reject non-creator updates", async () => {
      const otherDeviceId = uuidv4();
      const mockRoom = {
        id: validRoomId,
        name: "Test Room",
        creator_device_id: validDeviceId,
      };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({ data: mockRoom, error: null }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .patch(`/api/rooms/${validRoomId}`)
        .set("X-Device-ID", otherDeviceId)
        .send({ name: "Hacked Name" })
        .expect(403);

      expect(response.body.error).toContain("creator");
    });

    it("should reject empty update object", async () => {
      const mockRoom = {
        id: validRoomId,
        creator_device_id: validDeviceId,
      };

      mockSupabase = {
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest
                .fn()
                .mockResolvedValue({ data: mockRoom, error: null }),
            }),
          }),
        }),
      };

      const response = await request(app)
        .patch(`/api/rooms/${validRoomId}`)
        .set("X-Device-ID", validDeviceId)
        .send({})
        .expect(400);

      expect(response.body.error).toContain("No valid fields");
    });
  });
});

// Mock Express app (would be imported from actual app file)
const app = {} as any;
