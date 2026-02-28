"use client";

import { useState, useMemo } from "react";
import { Button, Chip, Snackbar, Alert, Box } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import PublishIcon from "@mui/icons-material/Publish";
import { useBuilder } from "@/contexts/BuilderContext";
import { useHomeScreen } from "@/hooks/useHomeScreen";
import { useSaveConfig, usePublishRevision } from "@/hooks/useHomeScreenMutations";

function useHasUnsavedChanges(): boolean {
  const { draftConfig } = useBuilder();
  const { data } = useHomeScreen();
  return useMemo(() => {
    const latest = data?.latestRevision?.config;
    if (!latest) return true;
    return JSON.stringify(draftConfig) !== JSON.stringify(latest);
  }, [draftConfig, data?.latestRevision?.config]);
}

export function SavePublishBar() {
  const hasUnsaved = useHasUnsavedChanges();
  const { draftConfig } = useBuilder();
  const { data: homeData } = useHomeScreen();
  const saveMutation = useSaveConfig();
  const publishMutation = usePublishRevision();
  const [snack, setSnack] = useState<{ message: string; severity: "success" | "error" } | null>(null);

  const latestRevisionId = useMemo(
    () => saveMutation.data?.revisionId ?? homeData?.latestRevision?.id ?? null,
    [saveMutation.data?.revisionId, homeData?.latestRevision?.id]
  );

  const handleSave = () => {
    saveMutation.mutate(draftConfig, {
      onSuccess: () => setSnack({ message: "Saved successfully", severity: "success" }),
      onError: (e) => setSnack({ message: e.message || "Save failed", severity: "error" }),
    });
  };

  const handlePublish = (revisionId: string) => {
    publishMutation.mutate(revisionId, {
      onSuccess: () => setSnack({ message: "Published successfully", severity: "success" }),
      onError: (e) => setSnack({ message: e.message || "Publish failed", severity: "error" }),
    });
  };

  return (
    <Box className="flex flex-wrap items-center gap-2 mb-4">
      {hasUnsaved && (
        <Chip label="Unsaved changes" color="warning" size="small" />
      )}
      <Button
        variant="contained"
        startIcon={<SaveIcon />}
        onClick={handleSave}
        disabled={!hasUnsaved || saveMutation.isPending}
        aria-label="Save draft"
      >
        {saveMutation.isPending ? "Saving…" : "Save"}
      </Button>
      <Button
        variant="outlined"
        startIcon={<PublishIcon />}
        onClick={() => latestRevisionId && handlePublish(latestRevisionId)}
        disabled={!latestRevisionId || publishMutation.isPending}
        aria-label="Publish latest revision"
      >
        {publishMutation.isPending ? "Publishing…" : "Publish latest"}
      </Button>
      {snack && (
        <Snackbar
          open
          autoHideDuration={4000}
          onClose={() => setSnack(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert onClose={() => setSnack(null)} severity={snack.severity}>
            {snack.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}
