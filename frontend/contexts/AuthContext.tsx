"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { setAuthTokenForApi } from "@/lib/api";

type User = { id: string; email: string; role: string } | null;

type AuthContextValue = {
  token: string | null;
  user: User;
  setAuth: (token: string | null, user?: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

const PUBLIC_PATHS = ["/login", "/register"];

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [token, setTokenState] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(TOKEN_KEY);
    }
    return null;
  });

  const [user, setUser] = useState<User>(() => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    }
    return null;
  });

  const setAuth = useCallback((t: string | null, u?: User) => {
    setTokenState(t);
    setUser(u ?? null);
    if (t) {
      localStorage.setItem(TOKEN_KEY, t);
      setAuthTokenForApi(t);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (u) {
      localStorage.setItem(USER_KEY, JSON.stringify(u));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    setAuth(null);
    router.push("/login");
  }, [setAuth, router]);

  // Sync token to API layer on mount
  useEffect(() => {
    if (token) {
      setAuthTokenForApi(token);
    }
  }, [token]);

  // Redirect unauthenticated users to login, authenticated users away from public pages
  useEffect(() => {
    if (!token && !PUBLIC_PATHS.includes(pathname)) {
      router.replace("/login");
    } else if (token && PUBLIC_PATHS.includes(pathname)) {
      router.replace("/");
    }
  }, [token, pathname, router]);

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, user, setAuth, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
