import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { DeviceIdentityStorage } from "../utils/DeviceIdentityStorage";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

interface UseDeviceIdentityResult {
  deviceId: string | null;
  isLoading: boolean;
  error: Error | null;
  isInitialized: boolean;
}

/**
 * Custom hook for device identity initialization
 *
 * Handles:
 * - Loading existing device ID from storage
 * - Generating new device ID on first launch
 * - Registering device ID with backend
 * - Retry logic for registration failures
 *
 * @returns DeviceIdentity state and loading status
 */
export function useDeviceIdentity(): UseDeviceIdentityResult {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeDeviceIdentity();
  }, []);

  async function initializeDeviceIdentity() {
    try {
      setIsLoading(true);
      setError(null);

      // Step 1: Try to load existing device ID from storage
      let existingDeviceId = await DeviceIdentityStorage.getDeviceId();

      if (existingDeviceId) {
        console.log("Found existing device ID:", existingDeviceId);
        setDeviceId(existingDeviceId);
        setIsInitialized(true);
        setIsLoading(false);
        return;
      }

      // Step 2: Generate new UUID v4 for first-time launch
      console.log("First launch detected, generating new device ID");
      const newDeviceId = uuidv4();
      console.log("Generated device ID:", newDeviceId);

      // Step 3: Store the device ID locally
      const stored = await DeviceIdentityStorage.setDeviceId(newDeviceId);
      if (!stored) {
        throw new Error("Failed to store device ID locally");
      }

      // Step 4: Register device with backend
      await registerDeviceWithBackend(newDeviceId);

      // Success!
      setDeviceId(newDeviceId);
      setIsInitialized(true);
    } catch (err) {
      console.error("Error initializing device identity:", err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }

  async function registerDeviceWithBackend(
    deviceId: string,
    retryCount = 0,
  ): Promise<void> {
    const MAX_RETRIES = 3;
    const RETRY_DELAY_MS = 2000;

    try {
      console.log(
        `Registering device with backend (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`,
      );

      const response = await fetch(`${API_BASE_URL}/api/devices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ deviceId }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
            `Registration failed with status ${response.status}`,
        );
      }

      const data = await response.json();
      console.log("Device registered successfully:", data);
    } catch (err) {
      console.error("Error registering device:", err);

      // Retry logic
      if (retryCount < MAX_RETRIES) {
        console.log(`Retrying in ${RETRY_DELAY_MS}ms...`);
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        return registerDeviceWithBackend(deviceId, retryCount + 1);
      }

      // Max retries exceeded
      throw new Error(
        `Failed to register device after ${MAX_RETRIES + 1} attempts: ${(err as Error).message}`,
      );
    }
  }

  return {
    deviceId,
    isLoading,
    error,
    isInitialized,
  };
}
