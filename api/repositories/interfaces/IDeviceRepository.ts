/**
 * Device Repository Interface
 * Abstraction for device data operations
 */
export interface Device {
  id: string;
  device_id: string;
  created_at: string;
}

export interface IDeviceRepository {
  /**
   * Create a new device record
   */
  create(deviceId: string): Promise<Device>;

  /**
   * Find device by device_id
   */
  findByDeviceId(deviceId: string): Promise<Device | null>;

  /**
   * Check if device exists
   */
  exists(deviceId: string): Promise<boolean>;
}
