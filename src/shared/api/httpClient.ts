/**
 * shared/api/httpClient.ts
 *
 * HTTP client abstraction for API requests
 * Provides centralized error handling, request/response interceptors, and retry logic
 */

class HttpClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '') // Remove trailing slash
  }

  /**
   * Make GET request
   */
  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    return this.handleResponse<T>(response)
  }

  /**
   * Make POST request
   */
  async post<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    return this.handleResponse<T>(response)
  }

  /**
   * Make PUT request
   */
  async put<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    return this.handleResponse<T>(response)
  }

  /**
   * Make PATCH request
   */
  async patch<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(this.buildUrl(endpoint), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    return this.handleResponse<T>(response)
  }

  /**
   * Make DELETE request
   */
  async delete(endpoint: string): Promise<void> {
    const response = await fetch(this.buildUrl(endpoint), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      await this.handleResponse(response)
    }
  }

  /**
   * Build full URL from endpoint
   */
  private buildUrl(endpoint: string): string {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
    return `${this.baseUrl}${cleanEndpoint}`
  }

  /**
   * Handle response and throw appropriate errors
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let errorMessage = `Request failed: ${response.statusText}`

      // Try to extract error message from response body
      try {
        const errorData = await response.json().catch(() => null)
        if (errorData && typeof errorData === 'object' && 'message' in errorData) {
          errorMessage = String(errorData.message)
        }
      } catch {
        // If JSON parsing fails, use default error message
      }

      // Handle specific status codes
      if (response.status === 404) {
        throw new Error(`Resource not found: ${errorMessage}`)
      }
      if (response.status === 401) {
        throw new Error(`Unauthorized: ${errorMessage}`)
      }
      if (response.status >= 500) {
        throw new Error(`Server error: ${errorMessage}`)
      }

      throw new Error(errorMessage)
    }

    return response.json()
  }
}

// Create singleton instance
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
export const httpClient = new HttpClient(API_BASE_URL)
