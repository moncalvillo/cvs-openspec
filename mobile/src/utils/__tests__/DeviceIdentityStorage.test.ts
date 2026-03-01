import { DeviceIdentityStorage } from "../DeviceIdentityStorage";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { v4 as uuidv4 } from "uuid";

// Mock dependencies
jest.mock("expo-secure-store");
jest.mock("@react-native-async-storage/async-storage");
jest.mock("react-native/Libraries/Utilities/Platform", () => ({
  OS: "ios",
  select: jest.fn(),
}));

describe("DeviceIdentityStorage", () => {
  const mockDeviceId = uuidv4();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getDeviceId", () => {
    it("should use SecureStore on iOS", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(mockDeviceId);

      const result = await DeviceIdentityStorage.getDeviceId();

      expect(SecureStore.getItemAsync).toHaveBeenCalledWith("device_id");
      expect(result).toBe(mockDeviceId);
    });

    it("should use SecureStore on Android", async () => {
      (Platform.OS as any) = "android";
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(mockDeviceId);

      const result = await DeviceIdentityStorage.getDeviceId();

      expect(SecureStore.getItemAsync).toHaveBeenCalledWith("device_id");
      expect(result).toBe(mockDeviceId);
    });

    it("should use AsyncStorage on web", async () => {
      (Platform.OS as any) = "web";
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(mockDeviceId);

      const result = await DeviceIdentityStorage.getDeviceId();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith("device_id");
      expect(result).toBe(mockDeviceId);
      expect(SecureStore.getItemAsync).not.toHaveBeenCalled();
    });

    it("should return null when no device ID is stored", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

      const result = await DeviceIdentityStorage.getDeviceId();

      expect(result).toBeNull();
    });

    it("should fallback to AsyncStorage if SecureStore fails", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.getItemAsync as jest.Mock).mockRejectedValue(
        new Error("SecureStore error"),
      );
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(mockDeviceId);

      const result = await DeviceIdentityStorage.getDeviceId();

      expect(SecureStore.getItemAsync).toHaveBeenCalled();
      expect(AsyncStorage.getItem).toHaveBeenCalledWith("device_id");
      expect(result).toBe(mockDeviceId);
    });

    it("should return null if both SecureStore and AsyncStorage fail", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.getItemAsync as jest.Mock).mockRejectedValue(
        new Error("SecureStore error"),
      );
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(
        new Error("AsyncStorage error"),
      );

      const result = await DeviceIdentityStorage.getDeviceId();

      expect(result).toBeNull();
    });
  });

  describe("setDeviceId", () => {
    it("should use SecureStore on iOS", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);

      const result = await DeviceIdentityStorage.setDeviceId(mockDeviceId);

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        "device_id",
        mockDeviceId,
      );
      expect(result).toBe(true);
    });

    it("should use SecureStore on Android", async () => {
      (Platform.OS as any) = "android";
      (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);

      const result = await DeviceIdentityStorage.setDeviceId(mockDeviceId);

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        "device_id",
        mockDeviceId,
      );
      expect(result).toBe(true);
    });

    it("should use AsyncStorage on web", async () => {
      (Platform.OS as any) = "web";
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const result = await DeviceIdentityStorage.setDeviceId(mockDeviceId);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "device_id",
        mockDeviceId,
      );
      expect(result).toBe(true);
      expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    });

    it("should fallback to AsyncStorage if SecureStore fails", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.setItemAsync as jest.Mock).mockRejectedValue(
        new Error("SecureStore error"),
      );
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const result = await DeviceIdentityStorage.setDeviceId(mockDeviceId);

      expect(SecureStore.setItemAsync).toHaveBeenCalled();
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "device_id",
        mockDeviceId,
      );
      expect(result).toBe(true);
    });

    it("should return false if both SecureStore and AsyncStorage fail", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.setItemAsync as jest.Mock).mockRejectedValue(
        new Error("SecureStore error"),
      );
      (AsyncStorage.setItem as jest.Mock).mockRejectedValue(
        new Error("AsyncStorage error"),
      );

      const result = await DeviceIdentityStorage.setDeviceId(mockDeviceId);

      expect(result).toBe(false);
    });
  });

  describe("clearDeviceId", () => {
    it("should clear from SecureStore on iOS", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined);

      const result = await DeviceIdentityStorage.clearDeviceId();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("device_id");
      expect(result).toBe(true);
    });

    it("should clear from AsyncStorage on web", async () => {
      (Platform.OS as any) = "web";
      (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);

      const result = await DeviceIdentityStorage.clearDeviceId();

      expect(AsyncStorage.removeItem).toHaveBeenCalledWith("device_id");
      expect(result).toBe(true);
    });

    it("should return false on error", async () => {
      (Platform.OS as any) = "ios";
      (SecureStore.deleteItemAsync as jest.Mock).mockRejectedValue(
        new Error("Delete error"),
      );

      const result = await DeviceIdentityStorage.clearDeviceId();

      expect(result).toBe(false);
    });
  });
});
