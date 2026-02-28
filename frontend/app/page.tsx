"use client";

import { useState } from "react";
import { Box, Button, Container, Paper, Typography, CircularProgress, Alert, Tabs, Tab, IconButton, Menu, MenuItem, Chip, Divider } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import BuildIcon from "@mui/icons-material/Build";
import HistoryIcon from "@mui/icons-material/History";
import { HydrateDraftFromServer } from "@/components/HydrateDraftFromServer";
import { useHomeScreen } from "@/hooks/useHomeScreen";
import { useAuth } from "@/contexts/AuthContext";
import { useBuilder } from "@/contexts/BuilderContext";
import { CarouselEditor } from "@/components/builder/CarouselEditor";
import { TextSectionEditor } from "@/components/builder/TextSectionEditor";
import { CTASectionEditor } from "@/components/builder/CTASectionEditor";
import { SortableSectionWrapper } from "@/components/builder/SortableSectionWrapper";
import { MobileFrame } from "@/components/preview/MobileFrame";
import { SavePublishBar } from "@/components/SavePublishBar";
import { RevisionsList } from "@/components/RevisionsList";
import type { SectionKey } from "@/lib/config-schema";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import type { ReactNode } from "react";

const SECTION_EDITORS: Record<SectionKey, ReactNode> = {
  carousel: <CarouselEditor />,
  textSection: <TextSectionEditor />,
  cta: <CTASectionEditor />,
};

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

  const isViewer = user?.role === "VIEWER";

  return (
    <>
      <HydrateDraftFromServer />
      <Box component="header" className="border-b border-gray-200 py-3">
        <Container maxWidth="xl" className="flex items-center justify-between">
          <Typography variant="h6" fontWeight={600}>
            Home Screen {isViewer ? "Preview" : "Builder"}
          </Typography>
          <Box className="flex items-center gap-2">
            <Button
              variant="outlined"
              size="small"
              href="/preview"
              target="_blank"
              startIcon={<OpenInNewIcon />}
            >
              Preview Published
            </Button>
            {user && (
              <Chip label={user.role} size="small" variant="outlined" color="primary" />
            )}
            <UserMenu />
          </Box>
        </Container>
      </Box>
      <Container maxWidth="xl" className="py-6">
        {isViewer ? (
          <Box className="flex justify-center">
            <Paper variant="outlined" className="p-4" sx={{ maxWidth: 700, width: "100%" }}>
              <Typography variant="h6" gutterBottom>
                Preview
              </Typography>
              <Box className="bg-gray-100 rounded-lg p-4 flex justify-center">
                <MobileFrame />
              </Box>
            </Paper>
          </Box>
        ) : (
          <Box className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Paper variant="outlined" className="p-4">
              <BuilderPanel />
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
        )}
      </Container>
    </>
  );
}

function SortableSections() {
  const { draftConfig, reorderSections } = useBuilder();
  const sectionOrder = draftConfig.sectionOrder ?? ["carousel", "textSection", "cta"];

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sectionOrder.indexOf(active.id as SectionKey);
      const newIndex = sectionOrder.indexOf(over.id as SectionKey);
      reorderSections(arrayMove(sectionOrder, oldIndex, newIndex));
    }
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
        <Box className="space-y-6">
          {sectionOrder.map((key) => (
            <SortableSectionWrapper key={key} id={key}>
              {SECTION_EDITORS[key]}
            </SortableSectionWrapper>
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  );
}

function BuilderPanel() {
  const [tab, setTab] = useState(0);

  return (
    <>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab icon={<BuildIcon fontSize="small" />} label="Builder" iconPosition="start" sx={{ textTransform: "none" }} />
        <Tab icon={<HistoryIcon fontSize="small" />} label="Revisions" iconPosition="start" sx={{ textTransform: "none" }} />
      </Tabs>

      {tab === 0 && (
        <>
          <SavePublishBar />
          <SortableSections />
        </>
      )}

      {tab === 1 && <RevisionsList />}
    </>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  if (!user) return null;

  return (
    <>
      <IconButton
        onClick={(e) => setAnchorEl(e.currentTarget)}
        size="small"
        aria-label="User menu"
        aria-controls={open ? "user-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
      >
        <AccountCircleIcon />
      </IconButton>
      <Menu
        id="user-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { minWidth: 200 } } }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2">{user.email}</Typography>
          <Typography variant="caption" color="text.secondary">
            Role: {user.role}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            logout();
          }}
        >
          Log out
        </MenuItem>
      </Menu>
    </>
  );
}
