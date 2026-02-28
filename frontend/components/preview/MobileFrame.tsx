"use client";

import { useState } from "react";
import { Box, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { PreviewContent } from "./PreviewContent";

const SIZES = [
  { value: 375, label: "Small (375px)" },
  { value: 430, label: "Large (430px)" },
] as const;

export function MobileFrame() {
  const [width, setWidth] = useState<number>(375);

  return (
    <Box className="flex flex-col items-center gap-4">
      <ToggleButtonGroup
        value={width}
        exclusive
        onChange={(_, v) => v != null && setWidth(v)}
        size="small"
        aria-label="Device size"
      >
        {SIZES.map((s) => (
          <ToggleButton key={s.value} value={s.value} aria-label={s.label}>
            {s.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Box
        className="rounded-3xl overflow-hidden border-8 border-gray-800 shadow-xl bg-white"
        sx={{ width: width + 16, maxWidth: "100%" }}
      >
        <Box
          className="rounded-b-2xl overflow-hidden bg-white"
          sx={{ width, height: 600, maxWidth: "100%" }}
        >
          <PreviewContent />
        </Box>
      </Box>
    </Box>
  );
}
