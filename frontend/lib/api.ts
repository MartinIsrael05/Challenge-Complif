import {
  AuthResponse,
  BusinessDetail,
  BusinessFilters,
  PaginatedBusinesses,
  User
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

type RequestInitWithJson = Omit<RequestInit, 'body'> & {
  body?: Record<string, unknown>;
}

async function apiRequest<T>(
  path: string,
  token: string,
  options: RequestInitWithJson = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store'
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({ message: 'Unknown error' }));
    const message =
      typeof payload.message === 'string'
        ? payload.message
        : Array.isArray(payload.message)
          ? payload.message.join(', ')
          : 'Request failed';
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', '', {
    method: 'POST',
    body: { email, password }
  });
}

export async function logout(token: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/auth/logout', token, {
    method: 'POST'
  });
}

export async function listBusinesses(
  token: string,
  filters: BusinessFilters
): Promise<PaginatedBusinesses> {
  const query = new URLSearchParams();
  query.set('page', String(filters.page));
  query.set('limit', String(filters.limit));
  if (filters.name) query.set('name', filters.name);
  if (filters.status) query.set('status', filters.status);
  if (filters.country) query.set('country', filters.country.toUpperCase());

  return apiRequest<PaginatedBusinesses>(`/businesses?${query.toString()}`, token);
}

export async function createBusiness(
  token: string,
  payload: Record<string, unknown>
): Promise<{ id: string }> {
  return apiRequest<{ id: string }>('/businesses', token, {
    method: 'POST',
    body: payload
  });
}

export async function getBusiness(token: string, id: string): Promise<BusinessDetail> {
  return apiRequest<BusinessDetail>(`/businesses/${id}`, token);
}

export async function listBusinessDocuments(token: string, id: string) {
  return apiRequest(`/businesses/${id}/documents`, token);
}

export async function uploadBusinessDocument(
  token: string,
  id: string,
  payload: Record<string, unknown>
) {
  return apiRequest(`/businesses/${id}/documents`, token, {
    method: 'POST',
    body: payload
  });
}

export async function updateBusinessStatus(
  token: string,
  id: string,
  status: string,
  note?: string
) {
  return apiRequest(`/businesses/${id}/status`, token, {
    method: 'PATCH',
    body: {
      status,
      note
    }
  });
}

export function parseUser(raw: string): User | null {
  try {
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}
