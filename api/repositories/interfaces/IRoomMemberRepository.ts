/**
 * Room Member Repository Interface
 * Abstraction for room membership operations
 */
export interface RoomMember {
  device_id: string;
  room_id: string;
  display_name: string | null;
  score: number;
  joined_at: string;
}

export interface CreateMemberDTO {
  deviceId: string;
  roomId: string;
  displayName?: string | null;
  score?: number;
}

export interface UpdateMemberDTO {
  displayName?: string;
  score?: number;
}

export interface IRoomMemberRepository {
  /**
   * Add member to room
   */
  create(data: CreateMemberDTO): Promise<RoomMember>;

  /**
   * Find member in room
   */
  findByDeviceAndRoom(
    deviceId: string,
    roomId: string,
  ): Promise<RoomMember | null>;

  /**
   * Get all members in room, sorted by score DESC
   */
  findByRoom(roomId: string): Promise<RoomMember[]>;

  /**
   * Count members in room
   */
  countByRoom(roomId: string): Promise<number>;

  /**
   * Update member data (score or display name)
   */
  update(
    deviceId: string,
    roomId: string,
    data: UpdateMemberDTO,
  ): Promise<RoomMember | null>;

  /**
   * Update score with delta (increment/decrement)
   */
  updateScore(
    deviceId: string,
    roomId: string,
    delta: number,
  ): Promise<RoomMember | null>;

  /**
   * Remove member from room
   */
  delete(deviceId: string, roomId: string): Promise<void>;

  /**
   * Check if member exists in room
   */
  exists(deviceId: string, roomId: string): Promise<boolean>;
}
