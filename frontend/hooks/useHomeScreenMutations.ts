"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiFetch } from "@/lib/api";
import type { HomeConfig } from "@/lib/config-schema";
import { useAuth } from "@/contexts/AuthContext";
import { useBuilder } from "@/contexts/BuilderContext";

type SaveResponse = { revisionId: string };

export function useSaveConfig() {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { setDraft } = useBuilder();

  return useMutation({
    mutationFn: async (data: HomeConfig) => {
      const res = await apiFetch<SaveResponse>(
        "/home-screen/revisions",
        {
          method: "POST",
          body: JSON.stringify({ data }),
        },
        token
      );
      return res;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.homeScreen });
      queryClient.invalidateQueries({ queryKey: queryKeys.revisions });
      setDraft(variables);
    },
  });
}

export function usePublishRevision() {
  const queryClient = useQueryClient();
  const { token } = useAuth();

  return useMutation({
    mutationFn: async (revisionId: string) => {
      await apiFetch(
        `/home-screen/revisions/${encodeURIComponent(revisionId)}/publish`,
        {
          method: "POST",
        },
        token
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.homeScreen });
      queryClient.invalidateQueries({ queryKey: queryKeys.revisions });
    },
  });
}

type RestoreResponse = { revisionId: string; config: HomeConfig };

export function useRestoreRevision() {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { setDraft } = useBuilder();

  return useMutation({
    mutationFn: async (revisionId: string) => {
      const res = await apiFetch<RestoreResponse>(
        `/home-screen/revisions/${encodeURIComponent(revisionId)}/restore`,
        {
          method: "POST",
        },
        token
      );
      return res;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.homeScreen });
      queryClient.invalidateQueries({ queryKey: queryKeys.revisions });
      setDraft(data.config);
    },
  });
}
