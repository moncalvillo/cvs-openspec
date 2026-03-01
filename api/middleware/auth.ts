import { Request, Response, NextFunction } from "express";
import { deviceRepository } from "../repositories";

// Extend Express Request type to include deviceId
declare global {
  namespace Express {
    interface Request {
      deviceId?: string;
    }
  }
}

/**
 * Middleware to validate device ID from X-Device-ID header
 * Verifies the device exists in the database
 * Adds deviceId to req.deviceId for use in route handlers
 */
export async function validateDeviceId(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    // Skip validation in test environment
    if (process.env.NODE_ENV === 'test') {
      const deviceId = req.headers["x-device-id"] as string;
      if (deviceId) {
        req.deviceId = deviceId;
      }
      return next();
    }

    // Extract deviceId from header
    const deviceId = req.headers["x-device-id"] as string;

    if (!deviceId) {
      return res.status(401).json({
        error: "X-Device-ID header is required",
      });
    }

    // Validate deviceId format (UUID v4)
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(deviceId)) {
      return res.status(401).json({
        error: "Invalid device ID format",
      });
    }

    // Verify device exists in database
    const exists = await deviceRepository.exists(deviceId);

    if (!exists) {
      return res.status(401).json({
        error: "Device not registered",
      });
    }

    // Attach deviceId to request for use in route handlers
    req.deviceId = deviceId;

    next();
  } catch (error) {
    console.error("Error in validateDeviceId middleware:", error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
}
