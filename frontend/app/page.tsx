"use client";

import { Box, Button, Container, Paper, Typography, CircularProgress, Alert } from "@mui/material";
import { HydrateDraftFromServer } from "@/components/HydrateDraftFromServer";
import { useHomeScreen } from "@/hooks/useHomeScreen";
import { useAuth } from "@/contexts/AuthContext";
import { CarouselEditor } from "@/components/builder/CarouselEditor";
import { TextSectionEditor } from "@/components/builder/TextSectionEditor";
import { CTASectionEditor } from "@/components/builder/CTASectionEditor";
import { MobileFrame } from "@/components/preview/MobileFrame";
import { SavePublishBar } from "@/components/SavePublishBar";
import { RevisionsList } from "@/components/RevisionsList";

export default function HomePage() {
  const { isLoading, isError, error } = useHomeScreen();
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated || isLoading) {
    return (
      <Box className="flex items-center justify-center min-h-[40vh]">
        <CircularProgress />
      </Box>
    );
  }
  if (isError) {
    return (
      <Container maxWidth="xl" className="py-6">
        <Alert severity="error">{error?.message ?? "Failed to load home screen"}</Alert>
      </Container>
    );
  }

  return (
    <>
      <HydrateDraftFromServer />
      <Box component="header" className="border-b border-gray-200 py-3">
        <Container maxWidth="xl" className="flex items-center justify-between">
          <Typography variant="h6" fontWeight={600}>
            Home Screen Builder
          </Typography>
          <Box className="flex items-center gap-3">
            {user && (
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
            )}
            <Button variant="outlined" size="small" onClick={logout}>
              Log out
            </Button>
          </Box>
        </Container>
      </Box>
      <Container maxWidth="xl" className="py-6">
        <Box className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Paper variant="outlined" className="p-4">
            <Typography variant="h6" gutterBottom>
              Builder
            </Typography>
            <SavePublishBar />
            <Box className="space-y-6">
              <CarouselEditor />
              <Box>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Text Section
                </Typography>
                <TextSectionEditor />
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  CTA
                </Typography>
                <CTASectionEditor />
              </Box>
            </Box>
            <Box className="mt-6 pt-4 border-t border-gray-200">
              <RevisionsList />
            </Box>
          </Paper>
          <Paper variant="outlined" className="p-4">
            <Typography variant="h6" gutterBottom>
              Preview
            </Typography>
            <Box className="bg-gray-100 rounded-lg p-4 flex justify-center">
              <MobileFrame />
            </Box>
          </Paper>
        </Box>
      </Container>
    </>
  );
}
