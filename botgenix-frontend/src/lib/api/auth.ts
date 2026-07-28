import { apiFetch } from "./client";
import type { PublicUser } from "./types";

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

type UserResponse = { user: PublicUser };

export const register = (input: RegisterInput) =>
  apiFetch<UserResponse>("/api/v1/auth/register", {
    method: "POST",
    body: input,
    auth: false,
  });

export const login = (input: LoginInput) =>
  apiFetch<UserResponse>("/api/v1/auth/login", {
    method: "POST",
    body: input,
    auth: false,
  });

export const logout = () =>
  apiFetch<void>("/api/v1/auth/logout", { method: "POST" });

export const me = () => apiFetch<UserResponse>("/api/v1/auth/me");
