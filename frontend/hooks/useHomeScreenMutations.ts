"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { api } from "@/lib/api-client";
import type { HomeConfig } from "@/lib/config-schema";
import { useAuth } from "@/contexts/AuthContext";
import { useBuilder } from "@/contexts/BuilderContext";
import { useToast } from "@/contexts/ToastContext";

type SaveResponse = { revisionId: string };

export function useSaveConfig() {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { setDraft } = useBuilder();
  const { showError } = useToast();

  return useMutation({
    mutationFn: (data: HomeConfig) =>
      api.post<SaveResponse>("/home-screen/revisions", { data }, { token }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.homeScreen });
      queryClient.invalidateQueries({ queryKey: queryKeys.revisions });
      setDraft(variables);
    },
    onError: (e) => showError(e.message || "Save failed"),
  });
}

export function usePublishRevision() {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { showError } = useToast();

  return useMutation({
    mutationFn: (revisionId: string) =>
      api.post(
        `/home-screen/revisions/${encodeURIComponent(revisionId)}/publish`,
        undefined,
        { token }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.homeScreen });
      queryClient.invalidateQueries({ queryKey: queryKeys.revisions });
    },
    onError: (e) => showError(e.message || "Publish failed"),
  });
}

type RestoreResponse = { revisionId: string; config: HomeConfig };

export function useRestoreRevision() {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { setDraft } = useBuilder();
  const { showError } = useToast();

  return useMutation({
    mutationFn: (revisionId: string) =>
      api.post<RestoreResponse>(
        `/home-screen/revisions/${encodeURIComponent(revisionId)}/restore`,
        undefined,
        { token }
      ),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.homeScreen });
      queryClient.invalidateQueries({ queryKey: queryKeys.revisions });
      setDraft(data.config);
    },
    onError: (e) => showError(e.message || "Restore failed"),
  });
}

