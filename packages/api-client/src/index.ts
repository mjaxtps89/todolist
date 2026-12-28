import type { ApiErrorBody, ApiResponse, PaginatedResponse } from '@studyos/shared';

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

export interface ApiClientConfig {
  baseUrl: string;
  getAccessToken?: () => Promise<string | null> | string | null;
  credentials?: RequestCredentials;
}

export class StudyOSApiClient {
  private baseUrl: string;
  private getAccessToken?: () => Promise<string | null> | string | null;
  private credentials: RequestCredentials;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.getAccessToken = config.getAccessToken;
    this.credentials = config.credentials ?? 'include';
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && init.body) {
      headers.set('Content-Type', 'application/json');
    }

    if (this.getAccessToken) {
      const token = await this.getAccessToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
      credentials: this.credentials,
    });

    const json = (await res.json().catch(() => null)) as
      | ApiResponse<T>
      | { error?: ApiErrorBody }
      | null;

    if (!res.ok) {
      const err: ApiErrorBody =
        (json && 'error' in json && json.error) || {
          code: 'REQUEST_FAILED',
          message: `Request failed with status ${res.status}`,
        };
      throw new ApiClientError(res.status, err);
    }

    return json as T;
  }

  async get<T>(path: string): Promise<T> {
    const res = await this.request<ApiResponse<T>>(path, { method: 'GET' });
    return res.data;
  }

  async getList<T>(path: string): Promise<PaginatedResponse<T>> {
    return this.request<PaginatedResponse<T>>(path, { method: 'GET' });
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    const res = await this.request<ApiResponse<T>>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return res.data;
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    const res = await this.request<ApiResponse<T>>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return res.data;
  }

  async delete<T>(path: string): Promise<T> {
    const res = await this.request<ApiResponse<T>>(path, { method: 'DELETE' });
    return res.data;
  }
}
