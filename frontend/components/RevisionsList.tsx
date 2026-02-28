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
  Snackbar,
} from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { useRevisions } from "@/hooks/useRevisions";
import { useRestoreRevision } from "@/hooks/useHomeScreenMutations";
import { usePublishRevision } from "@/hooks/useHomeScreenMutations";
import { useState } from "react";

export function RevisionsList() {
  const { data: revisions, isLoading, isError, error } = useRevisions();
  const restoreMutation = useRestoreRevision();
  const publishMutation = usePublishRevision();
  const [snack, setSnack] = useState<{ message: string; severity: "success" | "error" } | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);

  const handleRestoreClick = (revisionId: string) => setRestoreTarget(revisionId);
  const handleRestoreConfirm = () => {
    if (!restoreTarget) return;
    restoreMutation.mutate(restoreTarget, {
      onSuccess: () => {
        setSnack({ message: "Revision restored", severity: "success" });
        setRestoreTarget(null);
      },
      onError: (e) => {
        setSnack({ message: e.message || "Restore failed", severity: "error" });
        setRestoreTarget(null);
      },
    });
  };

  const handlePublish = (revisionId: string) => {
    publishMutation.mutate(revisionId, {
      onSuccess: () => setSnack({ message: "Published", severity: "success" }),
      onError: (e) => setSnack({ message: e.message || "Publish failed", severity: "error" }),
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
            secondaryAction={
              <Box className="flex gap-1">
                <Button
                  size="small"
                  startIcon={<RestoreIcon />}
                  onClick={() => handleRestoreClick(rev.id)}
                  disabled={restoreMutation.isPending}
                  aria-label={`Restore revision ${rev.version}`}
                >
                  Restore
                </Button>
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
            }
          >
            <ListItemText
              primary={`Version ${rev.version}`}
              secondary={new Date(rev.createdAt).toLocaleString()}
            />
            {rev.isPublished && (
              <Chip label="Published" color="primary" size="small" sx={{ ml: 1 }} />
            )}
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
