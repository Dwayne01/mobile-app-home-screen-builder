"use client";

import { useMemo, useState } from "react";
import {
  Button,
  Chip,
  Box,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import PublishIcon from "@mui/icons-material/Publish";
import { useBuilder } from "@/contexts/BuilderContext";
import { useHomeScreen } from "@/hooks/useHomeScreen";
import { useSaveConfig, usePublishRevision } from "@/hooks/useHomeScreenMutations";
import { useToast } from "@/contexts/ToastContext";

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
  const { showSuccess } = useToast();
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);

  const latestRevisionId = useMemo(
    () => saveMutation.data?.revisionId ?? homeData?.latestRevision?.id ?? null,
    [saveMutation.data?.revisionId, homeData?.latestRevision?.id]
  );

  const handleSave = () => {
    saveMutation.mutate(draftConfig, {
      onSuccess: () => showSuccess("Saved successfully"),
    });
  };

  const handlePublishClick = () => setShowPublishConfirm(true);

  const handlePublishConfirm = () => {
    if (!latestRevisionId) return;
    publishMutation.mutate(latestRevisionId, {
      onSuccess: () => {
        showSuccess("Published successfully");
        setShowPublishConfirm(false);
      },
      onError: () => setShowPublishConfirm(false),
    });
  };

  return (
    <Box className="mb-4 space-y-2">
      <Box className="flex flex-wrap items-center gap-2">
        {hasUnsaved && (
          <Chip label="Unsaved changes" color="warning" size="small" />
        )}
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          disabled={!hasUnsaved || saveMutation.isPending}
          aria-label="Save draft"
          sx={{ minHeight: 40, minWidth: 44 }}
        >
          {saveMutation.isPending ? "Saving…" : "Save"}
        </Button>
        <Button
          variant="outlined"
          startIcon={<PublishIcon />}
          onClick={handlePublishClick}
          disabled={!latestRevisionId || publishMutation.isPending}
          aria-label="Publish latest revision"
          sx={{ minHeight: 40, minWidth: 44 }}
        >
          {publishMutation.isPending ? "Publishing…" : "Publish latest"}
        </Button>
      </Box>

      {saveMutation.isError && (
        <Alert severity="error" variant="outlined" onClose={() => saveMutation.reset()}>
          {saveMutation.error?.message || "Failed to save. Please try again."}
        </Alert>
      )}
      {publishMutation.isError && (
        <Alert severity="error" variant="outlined" onClose={() => publishMutation.reset()}>
          {publishMutation.error?.message || "Failed to publish. Please try again."}
        </Alert>
      )}

      <Dialog
        open={showPublishConfirm}
        onClose={() => setShowPublishConfirm(false)}
        aria-labelledby="publish-confirm-dialog-title"
        aria-describedby="publish-confirm-dialog-description"
      >
        <DialogTitle id="publish-confirm-dialog-title">
          Publish this version?
        </DialogTitle>
        <DialogContent id="publish-confirm-dialog-description">
          <Typography variant="body2">
            This will replace the currently live version with the latest saved revision.
            Users will immediately see the new content.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPublishConfirm(false)}>Cancel</Button>
          <Button
            onClick={handlePublishConfirm}
            variant="contained"
            color="primary"
            disabled={publishMutation.isPending}
          >
            {publishMutation.isPending ? "Publishing…" : "Publish"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
