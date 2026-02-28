"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { api } from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";
import type { HomeConfig } from "@/lib/config-schema";

type RevisionDetail = {
  id: string;
  version: number;
  config: HomeConfig;
  createdAt: string;
};

export function useRevision(revisionId: string | null) {
  const { token } = useAuth();
  return useQuery({
    queryKey: queryKeys.revision(revisionId ?? ""),
    queryFn: () =>
      api.get<RevisionDetail>(
        `/home-screen/revisions/${encodeURIComponent(revisionId!)}`,
        { token }
      ),
    enabled: !!token && !!revisionId,
  });
}
