"use client";

import { Box, CircularProgress, Alert } from "@mui/material";
import { DeviceFrame } from "@/components/preview/DeviceFrame";
import { usePublishedConfig } from "@/hooks/usePublishedConfig";

export default function PreviewPage() {
  const { data: config, isLoading, isError, error } = usePublishedConfig();

  if (isLoading) {
    return (
      <Box className="flex items-center justify-center min-h-screen bg-gray-50">
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !config) {
    return (
      <Box className="flex items-center justify-center min-h-screen bg-gray-50">
        <Alert severity="info" sx={{ maxWidth: 400 }}>
          {error?.message ?? "No published version available"}
        </Alert>
      </Box>
    );
  }

  return (
    <Box className="min-h-screen bg-gray-50 flex justify-center py-8">
      <DeviceFrame config={config} />
    </Box>
  );
}
