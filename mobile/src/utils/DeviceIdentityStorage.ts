import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const DEVICE_ID_KEY = "device_id";

/**
 * Device Identity Storage Utility
 *
 * Uses SecureStore (iOS Keychain / Android Keystore) where available,
 * falls back to AsyncStorage on unsupported platforms.
 */
export class DeviceIdentityStorage {
  private static isSecureStoreAvailable(): boolean {
    // SecureStore is available on iOS and Android
    // Not available on web
    return Platform.OS === "ios" || Platform.OS === "android";
  }

  /**
   * Get the stored device ID
   * @returns Promise<string | null> - Returns device ID or null if not stored
   */
  static async getDeviceId(): Promise<string | null> {
    try {
      if (this.isSecureStoreAvailable()) {
        // Try SecureStore first (encrypted storage)
        const deviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);
        return deviceId;
      } else {
        // Fallback to AsyncStorage
        const deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
        return deviceId;
      }
    } catch (error) {
      console.error("Error reading device ID from storage:", error);

      // If SecureStore fails, try AsyncStorage as fallback
      if (this.isSecureStoreAvailable()) {
        try {
          console.warn("SecureStore failed, falling back to AsyncStorage");
          const deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
          return deviceId;
        } catch (fallbackError) {
          console.error("AsyncStorage fallback also failed:", fallbackError);
          return null;
        }
      }

      return null;
    }
  }

  /**
   * Set (store) the device ID
   * @param deviceId - The UUID v4 device identifier to store
   * @returns Promise<boolean> - Returns true if successfully stored
   */
  static async setDeviceId(deviceId: string): Promise<boolean> {
    try {
      if (this.isSecureStoreAvailable()) {
        // Use SecureStore (encrypted)
        await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId);
        console.log("Device ID stored in SecureStore");
        return true;
      } else {
        // Fallback to AsyncStorage
        await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
        console.log("Device ID stored in AsyncStorage (fallback)");
        return true;
      }
    } catch (error) {
      console.error("Error storing device ID:", error);

      // If SecureStore fails, try AsyncStorage as fallback
      if (this.isSecureStoreAvailable()) {
        try {
          console.warn("SecureStore failed, falling back to AsyncStorage");
          await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
          console.log(
            "Device ID stored in AsyncStorage (fallback after SecureStore failure)",
          );
          return true;
        } catch (fallbackError) {
          console.error("AsyncStorage fallback also failed:", fallbackError);
          return false;
        }
      }

      return false;
    }
  }

  /**
   * Clear the stored device ID (useful for testing/debugging)
   * @returns Promise<boolean>
   */
  static async clearDeviceId(): Promise<boolean> {
    try {
      if (this.isSecureStoreAvailable()) {
        await SecureStore.deleteItemAsync(DEVICE_ID_KEY);
      } else {
        await AsyncStorage.removeItem(DEVICE_ID_KEY);
      }
      console.log("Device ID cleared from storage");
      return true;
    } catch (error) {
      console.error("Error clearing device ID:", error);
      return false;
    }
  }
}
