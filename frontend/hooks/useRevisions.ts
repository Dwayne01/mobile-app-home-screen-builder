"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { api } from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";

export type RevisionItem = {
  id: string;
  version: number;
  isPublished: boolean;
  createdAt: string;
};

export function useRevisions() {
  const { token } = useAuth();
  return useQuery({
    queryKey: queryKeys.revisions,
    queryFn: () => api.get<RevisionItem[]>("/home-screen/revisions", { token }),
    enabled: !!token,
  });
}

