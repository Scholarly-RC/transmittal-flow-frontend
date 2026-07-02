import { requestJson } from "./client";
import type {
  AuthTokenResponse,
  AuthUser,
  AuthUserListResponse,
  RegisterUserPayload,
  UpdateUserPayload,
} from "./types";

export async function loginWithPassword(username: string, password: string) {
  return requestJson<AuthTokenResponse>("/auth/login", {
    method: "POST",
    body: { username, password },
  });
}

export async function getCurrentUser(token: string) {
  return requestJson<AuthUser>("/auth/me", { token });
}

export async function getUsers(
  token: string,
  params: { limit?: number; offset?: number } = {},
) {
  return requestJson<AuthUserListResponse>("/auth/users", {
    token,
    query: { limit: params.limit ?? 200, offset: params.offset ?? 0 },
  });
}

export async function registerUser(
  token: string,
  payload: RegisterUserPayload,
) {
  return requestJson<AuthUser>("/auth/register", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateUser(
  token: string,
  userId: string,
  payload: UpdateUserPayload,
) {
  return requestJson<AuthUser>(`/auth/users/${userId}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}
