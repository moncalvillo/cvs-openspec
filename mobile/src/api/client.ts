import { DeviceIdentityStorage } from "../utils/DeviceIdentityStorage";
import { API_URL } from "../config";

const API_BASE_URL = API_URL;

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
  async get<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await this.makeRequest(endpoint, {
      ...options,
      method: "GET",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Request failed: ${response.status}`);
    }

    return response.json();
  }

  /**
   * POST request with authentication
   */
  async post<T = any>(
    endpoint: string,
    body?: any,
    options: RequestInit = {},
  ): Promise<T> {
    const response = await this.makeRequest(endpoint, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Request failed: ${response.status}`);
    }

    // DELETE returns 204 No Content, return empty object
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  /**
   * PATCH request with authentication
   */
  async patch<T = any>(
    endpoint: string,
    body?: any,
    options: RequestInit = {},
  ): Promise<T> {
    const response = await this.makeRequest(endpoint, {
      ...options,
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Request failed: ${response.status}`);
    }

    return response.json();
  }

  /**
   * DELETE request with authentication
   */
  async delete<T = any>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const response = await this.makeRequest(endpoint, {
      ...options,
      method: "DELETE",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Request failed: ${response.status}`);
    }

    // DELETE returns 204 No Content, return empty object
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for testing
export { ApiClient };
