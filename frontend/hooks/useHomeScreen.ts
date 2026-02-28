"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiFetch } from "@/lib/api";
import type { HomeConfig } from "@/lib/config-schema";
import { useAuth } from "@/contexts/AuthContext";

export type HomeScreenResponse = {
  homeScreenId: string;
  publishedRevisionId: string | null;
  latestRevision: {
    id: string;
    version: number;
    config: HomeConfig;
    createdAt: string;
  } | null;
  publishedRevision: {
    id: string;
    version: number;
    config: HomeConfig;
    createdAt: string;
  } | null;
};

export function useHomeScreen() {
  const { token } = useAuth();
  return useQuery({
    queryKey: queryKeys.homeScreen,
    queryFn: () => apiFetch<HomeScreenResponse>("/home-screen", {}, token),
    enabled: !!token,
  });
}
