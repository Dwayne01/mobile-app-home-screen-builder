"use client";

import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import PreviewIcon from "@mui/icons-material/Preview";
import { useRevisions } from "@/hooks/useRevisions";
import { useRestoreRevision } from "@/hooks/useHomeScreenMutations";
import { usePublishRevision } from "@/hooks/useHomeScreenMutations";
import { useRevision } from "@/hooks/useRevision";
import { useToast } from "@/contexts/ToastContext";
import { useState } from "react";
import type { HomeConfig } from "@/lib/config-schema";
import { DeviceFrame } from "@/components/preview/DeviceFrame";

export function RevisionsList() {
  const { data: revisions, isLoading, isError, error } = useRevisions();
  const restoreMutation = useRestoreRevision();
  const publishMutation = usePublishRevision();
  const { showSuccess, showError } = useToast();
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{ id: string; version: number } | null>(null);

  const { data: reviewData, isLoading: reviewLoading } = useRevision(reviewTarget?.id ?? null);

  const handleRestoreClick = (revisionId: string) => setRestoreTarget(revisionId);

  const handleRestoreConfirm = () => {
    if (!restoreTarget) return;
    restoreMutation.mutate(restoreTarget, {
      onSuccess: () => {
        showSuccess("Revision restored");
        setRestoreTarget(null);
      },
      onError: () => setRestoreTarget(null),
    });
  };

  const handlePublish = (revisionId: string) => {
    publishMutation.mutate(revisionId, {
      onSuccess: () => showSuccess("Published"),
    });
  };

  if (isLoading) {
    return (
      <Box className="flex justify-center p-4">
        <CircularProgress size={24} />
      </Box>
    );
  }
  if (isError) {
    return (
      <Alert severity="error">
        {error?.message ?? "Failed to load revisions"}
      </Alert>
    );
  }
  if (!revisions?.length) {
    return (
      <Typography color="text.secondary" variant="body2">
        No revisions yet. Save to create one.
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        Revisions
      </Typography>
      <List dense disablePadding>
        {revisions.map((rev) => (
          <ListItem
            key={rev.id}
            sx={{ flexWrap: "wrap", gap: 1 }}
          >
            <ListItemText
              primary={`Version ${rev.version}`}
              secondary={new Date(rev.createdAt).toLocaleString()}
              sx={{ flex: "1 1 auto", minWidth: 0 }}
            />
            {rev.isPublished && (
              <Chip label="Published" color="primary" size="small" />
            )}
            <Box className="flex gap-1 flex-shrink-0">
              <Button
                size="small"
                startIcon={<PreviewIcon />}
                onClick={() => setReviewTarget({ id: rev.id, version: rev.version })}
                aria-label={`Review revision ${rev.version}`}
              >
                Review
              </Button>
              {!rev.isPublished && (
                <Button
                  size="small"
                  startIcon={<RestoreIcon />}
                  onClick={() => handleRestoreClick(rev.id)}
                  disabled={restoreMutation.isPending}
                  aria-label={`Restore revision ${rev.version}`}
                >
                  Restore
                </Button>
              )}
              {!rev.isPublished && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => handlePublish(rev.id)}
                  disabled={publishMutation.isPending}
                  aria-label={`Publish revision ${rev.version}`}
                >
                  Publish
                </Button>
              )}
            </Box>
          </ListItem>
        ))}
      </List>
      <Dialog
        open={!!restoreTarget}
        onClose={() => setRestoreTarget(null)}
        aria-labelledby="restore-dialog-title"
        aria-describedby="restore-dialog-description"
      >
        <DialogTitle id="restore-dialog-title">Restore revision?</DialogTitle>
        <DialogContent id="restore-dialog-description">
          This will create a new revision from the selected one and load it into the builder. Your current draft will be replaced.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRestoreTarget(null)}>Cancel</Button>
          <Button onClick={handleRestoreConfirm} variant="contained" disabled={restoreMutation.isPending}>
            {restoreMutation.isPending ? "Restoring…" : "Restore"}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={!!reviewTarget}
        onClose={() => setReviewTarget(null)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="review-dialog-title"
      >
        <DialogTitle id="review-dialog-title">
          Review — Version {reviewTarget?.version}
        </DialogTitle>
        <DialogContent>
          {reviewLoading ? (
            <Box className="flex justify-center p-4">
              <CircularProgress size={24} />
            </Box>
          ) : reviewData ? (
            <RevisionPreview config={reviewData.config} />
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewTarget(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function RevisionPreview({ config }: { config: HomeConfig }) {
  return (
    <Box className="flex justify-center pt-2">
      <DeviceFrame config={config} maxHeight={550} />
    </Box>
  );
}
