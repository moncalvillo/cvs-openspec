import {
  createDeviceRepository,
  createRoomRepository,
  createRoomMemberRepository,
} from "./factory";

// Singleton instances
export const deviceRepository = createDeviceRepository();
export const roomRepository = createRoomRepository();
export const roomMemberRepository = createRoomMemberRepository();

// Export types
export * from "./interfaces";
