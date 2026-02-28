"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useToast } from "@/contexts/ToastContext";

type AuthResponse = {
  token: string;
  user: { id: string; email: string; role: string };
};

export function useLogin() {
  const { showError } = useToast();

  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      api.post<AuthResponse>("/auth/login", credentials, { noAuth: true }),
    onError: (e) => showError(e.message || "Login failed"),
  });
}

export function useRegister() {
  const { showError } = useToast();

  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      api.post<AuthResponse>("/auth/register", credentials, { noAuth: true }),
    onError: (e) => showError(e.message || "Registration failed"),
  });
}
