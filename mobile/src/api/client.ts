import { DeviceIdentityStorage } from "../utils/DeviceIdentityStorage";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

/**
 * API Client with automatic device ID header injection
 *
 * This client ensures all requests include the X-Device-ID header
 * for authentication with the backend.
 */
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Make an authenticated request with X-Device-ID header
   */
  private async makeRequest(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<Response> {
    // Load device ID from storage
    const deviceId = await DeviceIdentityStorage.getDeviceId();

    if (!deviceId) {
      throw new Error(
        "Device ID not initialized. Cannot make authenticated request.",
      );
    }

    // Merge headers with X-Device-ID
    const headers = {
      "Content-Type": "application/json",
      "X-Device-ID": deviceId,
      ...options.headers,
    };

    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle 401 Unauthorized (invalid device ID)
      if (response.status === 401) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `Unauthorized: ${errorData.error || "Invalid device ID"}`,
        );
      }

      return response;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`API request failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * GET request with authentication
   */
  async get(endpoint: string, options: RequestInit = {}): Promise<Response> {
    return this.makeRequest(endpoint, {
      ...options,
      method: "GET",
    });
  }

  /**
   * POST request with authentication
   */
  async post(
    endpoint: string,
    body?: any,
    options: RequestInit = {},
  ): Promise<Response> {
    return this.makeRequest(endpoint, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * PATCH request with authentication
   */
  async patch(
    endpoint: string,
    body?: any,
    options: RequestInit = {},
  ): Promise<Response> {
    return this.makeRequest(endpoint, {
      ...options,
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * DELETE request with authentication
   */
  async delete(endpoint: string, options: RequestInit = {}): Promise<Response> {
    return this.makeRequest(endpoint, {
      ...options,
      method: "DELETE",
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for testing
export { ApiClient };
