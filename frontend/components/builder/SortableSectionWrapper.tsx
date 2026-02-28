"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Box, Typography } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import type { SectionKey } from "@/lib/config-schema";
import { SECTION_LABELS } from "@/lib/config-schema";
import type { ReactNode } from "react";

interface SortableSectionWrapperProps {
  id: SectionKey;
  children: ReactNode;
}

export function SortableSectionWrapper({ id, children }: SortableSectionWrapperProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Box ref={setNodeRef} style={style} {...attributes}>
      <Box className="flex items-center gap-2 mb-2">
        <Box
          ref={setActivatorNodeRef}
          {...listeners}
          sx={{
            cursor: "grab",
            display: "flex",
            alignItems: "center",
            color: "text.secondary",
            "&:hover": { color: "text.primary" },
            "&:active": { cursor: "grabbing" },
          }}
          aria-label={`Drag to reorder ${SECTION_LABELS[id]}`}
        >
          <DragIndicatorIcon fontSize="small" />
        </Box>
        <Typography variant="subtitle1" fontWeight={600}>
          {SECTION_LABELS[id]}
        </Typography>
      </Box>
      {children}
    </Box>
  );
}
