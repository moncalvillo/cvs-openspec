import { describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import request from "supertest";
import { v4 as uuidv4 } from "uuid";

// Mock Supabase client
jest.mock("@supabase/supabase-js");

describe("POST /api/devices", () => {
  let app: any;
  let mockSupabase: any;

  beforeEach(() => {
    // Setup would initialize Express app with routes
    // For now, this is a test structure placeholder
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should register a new device with valid UUID v4", async () => {
    const deviceId = uuidv4();

    // Mock Supabase response
    mockSupabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null }),
          }),
        }),
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: {
                id: uuidv4(),
                device_id: deviceId,
                created_at: new Date().toISOString(),
              },
            }),
          }),
        }),
      }),
    };

    const response = await request(app)
      .post("/api/devices")
      .send({ deviceId })
      .expect(201);

    expect(response.body).toHaveProperty("id");
    expect(response.body).toHaveProperty("deviceId", deviceId);
    expect(response.body).toHaveProperty("createdAt");
  });

  it("should return 400 for missing deviceId", async () => {
    const response = await request(app)
      .post("/api/devices")
      .send({})
      .expect(400);

    expect(response.body).toHaveProperty("error", "deviceId is required");
  });

  it("should return 400 for invalid UUID format", async () => {
    const response = await request(app)
      .post("/api/devices")
      .send({ deviceId: "not-a-uuid" })
      .expect(400);

    expect(response.body).toHaveProperty(
      "error",
      "deviceId must be a valid UUID v4",
    );
  });

  it("should return existing device if already registered", async () => {
    const deviceId = uuidv4();
    const existingDevice = {
      id: uuidv4(),
      device_id: deviceId,
      created_at: new Date().toISOString(),
    };

    mockSupabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: existingDevice }),
          }),
        }),
      }),
    };

    const response = await request(app)
      .post("/api/devices")
      .send({ deviceId })
      .expect(200);

    expect(response.body).toHaveProperty("id", existingDevice.id);
    expect(response.body).toHaveProperty(
      "message",
      "Device already registered",
    );
  });

  it("should accept UUID v4 specifically (version 4)", async () => {
    // Valid UUID v4 has '4' in the third group
    const validV4 = "550e8400-e29b-41d4-a716-446655440000";

    const response = await request(app)
      .post("/api/devices")
      .send({ deviceId: validV4 })
      .expect(201);

    expect(response.body).toHaveProperty("deviceId", validV4);
  });

  it("should reject non-v4 UUIDs", async () => {
    // UUID v1 example (has '1' in version position)
    const uuidV1 = "550e8400-e29b-11d4-a716-446655440000";

    const response = await request(app)
      .post("/api/devices")
      .send({ deviceId: uuidV1 })
      .expect(400);

    expect(response.body).toHaveProperty("error");
  });
});

describe("validateDeviceId middleware", () => {
  it("should return 401 if X-Device-ID header is missing", async () => {
    const response = await request(app).get("/api/protected-route").expect(401);

    expect(response.body).toHaveProperty(
      "error",
      "X-Device-ID header is required",
    );
  });

  it("should return 401 for invalid UUID format", async () => {
    const response = await request(app)
      .get("/api/protected-route")
      .set("X-Device-ID", "invalid-uuid")
      .expect(401);

    expect(response.body).toHaveProperty("error", "Invalid device ID format");
  });

  it("should return 401 if device is not registered", async () => {
    const unregisteredDeviceId = uuidv4();

    mockSupabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest
              .fn()
              .mockResolvedValue({ data: null, error: { code: "PGRST116" } }),
          }),
        }),
      }),
    };

    const response = await request(app)
      .get("/api/protected-route")
      .set("X-Device-ID", unregisteredDeviceId)
      .expect(401);

    expect(response.body).toHaveProperty("error", "Device not registered");
  });

  it("should allow request with valid registered device", async () => {
    const deviceId = uuidv4();

    mockSupabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { id: uuidv4(), device_id: deviceId },
            }),
          }),
        }),
      }),
    };

    const response = await request(app)
      .get("/api/protected-route")
      .set("X-Device-ID", deviceId)
      .expect(200);

    // Protected route would return success
  });
});
