import { Request, Response, NextFunction } from "express";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
);

/**
 * POST /api/devices
 * Register a new device in the system
 *
 * Request body:
 * {
 *   "deviceId": "uuid-v4-string"
 * }
 *
 * Response:
 * {
 *   "id": "uuid",
 *   "deviceId": "uuid",
 *   "createdAt": "timestamp"
 * }
 */
export async function registerDevice(req: Request, res: Response) {
  try {
    const { deviceId } = req.body;

    // Validate deviceId is provided
    if (!deviceId) {
      return res.status(400).json({
        error: "deviceId is required",
      });
    }

    // Validate deviceId is a valid UUID
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(deviceId)) {
      return res.status(400).json({
        error: "deviceId must be a valid UUID v4",
      });
    }

    // Check if device already exists
    const { data: existingDevice } = await supabase
      .from("devices")
      .select("*")
      .eq("device_id", deviceId)
      .single();

    if (existingDevice) {
      // Device already registered, return existing record
      return res.status(200).json({
        id: existingDevice.id,
        deviceId: existingDevice.device_id,
        createdAt: existingDevice.created_at,
        message: "Device already registered",
      });
    }

    // Register new device
    const { data: newDevice, error } = await supabase
      .from("devices")
      .insert({ device_id: deviceId })
      .select()
      .single();

    if (error) {
      console.error("Error registering device:", error);
      return res.status(500).json({
        error: "Failed to register device",
      });
    }

    return res.status(201).json({
      id: newDevice.id,
      deviceId: newDevice.device_id,
      createdAt: newDevice.created_at,
    });
  } catch (error) {
    console.error("Unexpected error in registerDevice:", error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
}
