import { request } from "./http";

export type AuthPayload = {
  username: string;
  password: string;
};

export type AuthResponse = {
  token: string;
};

export async function loginApi(payload: AuthPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/api/login", {
    method: "POST",
    body: payload,
  });
}

export async function registerApi(payload: AuthPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/api/register", {
    method: "POST",
    body: payload,
  });
}
