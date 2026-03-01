/**
 * Room Repository Interface
 * Abstraction for room data operations
 */
export interface Room {
  id: string;
  name: string;
  description?: string | null;
  created_by: string;
  max_members: number | null;
  member_count: number;
  score_edit_policy: "own" | "any";
  invite_code: string;
  created_at: string;
  updated_at: string;
}

export interface CreateRoomDTO {
  name: string;
  description?: string;
  createdBy: string;
  maxMembers?: number;
  scoreEditPolicy?: "own" | "any";
  inviteCode: string;
}

export interface UpdateRoomDTO {
  name?: string;
  description?: string;
  maxMembers?: number;
  scoreEditPolicy?: "own" | "any";
}

export interface IRoomRepository {
  /**
   * Create a new room
   */
  create(data: CreateRoomDTO): Promise<Room>;

  /**
   * Find room by ID
   */
  findById(roomId: string): Promise<Room | null>;

  /**
   * Find room by invite code
   */
  findByInviteCode(inviteCode: string): Promise<Room | null>;

  /**
   * Find all rooms where device is creator or member
   */
  findByDevice(deviceId: string): Promise<Room[]>;

  /**
   * Update room data (creator only)
   */
  update(roomId: string, data: UpdateRoomDTO): Promise<Room | null>;

  /**
   * Increment member count
   */
  incrementMemberCount(roomId: string): Promise<void>;

  /**
   * Decrement member count
   */
  decrementMemberCount(roomId: string): Promise<void>;
}
