const BASE_URL = 'http://127.0.0.1:8420';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export const fetchApi = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
  try {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${cleanEndpoint}`;

    console.log(`[API] Fetching: ${url}`);
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new ApiError(response.status, `API Error ${response.status}: ${errorText || response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error(`[API Error] Request failed for ${endpoint}:`, error);
    if (error instanceof ApiError) throw error;
    throw new Error(`Network error or backend unreachable at ${BASE_URL}`);
  }
};
