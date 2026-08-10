// Cliente HTTP centralizado. Cada función corresponde 1-a-1 con un endpoint
// real de tu backend Go (ver ENDPOINTS.md del backend). Nada de "capas" extra:
// un archivo, funciones planas, fácil de auditar contra el contrato.
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { accessToken?: string } = {}
): Promise<T> {
  const { accessToken, headers, ...rest } = options;
  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : undefined;

  if (!res.ok) {
    const code = body?.error?.code ?? "UNKNOWN_ERROR";
    const message = body?.error?.message ?? "Ocurrió un error inesperado";
    throw new ApiError(res.status, code, message);
  }

  return body as T;
}

// ---------- Tipos ----------
export type UserSummary = {
  id: string;
  email: string;
  full_name: string;
  roles: string[];
  training_center_id: string | null;
  features: string[];
};

export type SessionResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: UserSummary;
};

export type MeResponse = {
  id: string;
  email: string;
  actor_type: string;
  actor_id: string | null;
  roles: { name: string; training_center_id: string | null }[];
  features: string[];
  modules: string[];
};

export type UserListItem = {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
};

export type UserDetail = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  actor_type: string;
  actor_id: string | null;
  is_active: boolean;
  active_sessions: number;
  roles: { role_name: string; training_center_id: string | null }[];
};

export type SessionItem = {
  id: string;
  device_hint: string | null;
  ip_address: string | null;
  created_at: string;
  expires_at: string;
};

// ---------- Auth ----------
export const login = (email: string, password: string) =>
  request<SessionResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const refresh = (refreshToken: string) =>
  request<SessionResponse>("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

export const logout = (refreshToken: string) =>
  request<void>("/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

export const me = (accessToken: string) =>
  request<MeResponse>("/auth/me", { accessToken });

export const requestPasswordReset = (email: string) =>
  request<void>("/auth/password-reset/request", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const confirmPasswordReset = (token: string, newPassword: string) =>
  request<void>("/auth/password-reset/confirm", {
    method: "POST",
    body: JSON.stringify({ token, new_password: newPassword }),
  });

// ---------- Users ----------
export const listUsers = (
  accessToken: string,
  params: { page?: number; page_size?: number; is_active?: boolean; role?: string } = {}
) => {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.page_size) qs.set("page_size", String(params.page_size));
  if (params.is_active !== undefined) qs.set("is_active", String(params.is_active));
  if (params.role) qs.set("role", params.role);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request<{ items: UserListItem[]; total: number; page: number; page_size: number }>(
    `/users${suffix}`,
    { accessToken }
  );
};

export const createUser = (
  accessToken: string,
  payload: {
    email: string;
    first_name: string;
    last_name: string;
    actor_type: string;
    initial_role: string;
    training_center_id?: string | null;
  }
) =>
  request<{ id: string; email: string; temporary_password: string }>("/users", {
    method: "POST",
    accessToken,
    body: JSON.stringify(payload),
  });

export const getUser = (accessToken: string, id: string) =>
  request<UserDetail>(`/users/${id}`, { accessToken });

export const deactivateUser = (accessToken: string, id: string) =>
  request<void>(`/users/${id}/deactivate`, { method: "POST", accessToken });

export const listSessions = (accessToken: string, userId: string) =>
  request<SessionItem[]>(`/users/${userId}/sessions`, { accessToken });

export const assignRole = (
  accessToken: string,
  userId: string,
  payload: { role_name: string; training_center_id?: string | null; expires_at?: string | null }
) =>
  request<void>(`/users/${userId}/roles`, {
    method: "POST",
    accessToken,
    body: JSON.stringify(payload),
  });

export const revokeRole = (accessToken: string, userId: string, roleName: string) =>
  request<void>(`/users/${userId}/roles/${encodeURIComponent(roleName)}`, {
    method: "DELETE",
    accessToken,
  });
