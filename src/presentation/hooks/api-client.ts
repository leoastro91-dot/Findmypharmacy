export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: {
    code: string;
    message: string;
    details?: unknown;
  } | null;
  meta: {
    version: string;
    timestamp: string;
    requestId: string;
  };
}

const JSON_HEADERS = {
  'Content-Type': 'application/json'
} as const;

const buildFallbackError = (status: number): ApiEnvelope<never> => ({
  success: false,
  data: null,
  error: {
    code: 'HTTP_ERROR',
    message: `Request failed with status ${status}.`
  },
  meta: {
    version: 'v1',
    timestamp: new Date().toISOString(),
    requestId: 'client-generated'
  }
});

const request = async <T>(url: string, init: RequestInit = {}): Promise<ApiEnvelope<T>> => {
  const response = await fetch(url, {
    credentials: 'include',
    headers: JSON_HEADERS,
    ...init
  });

  try {
    return (await response.json()) as ApiEnvelope<T>;
  } catch {
    return buildFallbackError(response.status) as ApiEnvelope<T>;
  }
};

export const apiClient = {
  get<T>(url: string): Promise<ApiEnvelope<T>> {
    return request<T>(url);
  },

  post<T>(url: string, body: unknown): Promise<ApiEnvelope<T>> {
    return request<T>(url, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put<T>(url: string, body: unknown): Promise<ApiEnvelope<T>> {
    return request<T>(url, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  patch<T>(url: string, body: unknown): Promise<ApiEnvelope<T>> {
    return request<T>(url, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
  },

  delete<T>(url: string): Promise<ApiEnvelope<T>> {
    return request<T>(url, {
      method: 'DELETE'
    });
  }
};
