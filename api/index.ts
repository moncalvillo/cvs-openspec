// Load environment variables FIRST, before any other imports
import { config } from "dotenv";
config();

import express, { Request, Response, NextFunction } from "express";
import {
  createRoom,
  getRoomById,
  listRooms,
  updateRoom,
  joinRoom,
  leaveRoom,
} from "./routes/rooms";
import { registerDevice } from "./routes/devices";
import {
  getScoreboard,
  updateScore,
  updateDisplayName,
} from "./routes/scoreboard";
import { validateDeviceId } from "./middleware/auth";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, X-Device-ID",
  );

  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }

  next();
});

// Health check
app.get("/", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "Scoreboard API is running",
    version: "1.0.0",
  });
});

// Public routes (no authentication required)
app.post("/api/devices", registerDevice);

// Protected routes (require X-Device-ID header)
// Rooms
app.post("/api/rooms", validateDeviceId, createRoom);
app.get("/api/rooms", validateDeviceId, listRooms);
app.get("/api/rooms/:roomId", validateDeviceId, getRoomById);
app.patch("/api/rooms/:roomId", validateDeviceId, updateRoom);

// Invites
app.post("/api/rooms/join/:inviteCode", validateDeviceId, joinRoom);
app.delete("/api/rooms/:roomId/leave", validateDeviceId, leaveRoom);

// Scoreboard
app.get("/api/rooms/:roomId/scoreboard", validateDeviceId, getScoreboard);
app.patch(
  "/api/rooms/:roomId/members/:targetDeviceId/score",
  validateDeviceId,
  updateScore,
);
app.patch(
  "/api/rooms/:roomId/members/:targetDeviceId/name",
  validateDeviceId,
  updateDisplayName,
);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}`);
  console.log(`🔌 API base: http://localhost:${PORT}/api`);
});

export default app;
