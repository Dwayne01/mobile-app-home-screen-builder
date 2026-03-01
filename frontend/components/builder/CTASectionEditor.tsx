"use client";

import { TextField, Box } from "@mui/material";
import { useBuilder } from "@/contexts/BuilderContext";

export function CTASectionEditor() {
  const { draftConfig, updateDraft } = useBuilder();
  const { cta } = draftConfig;

  return (
    <Box className="space-y-4">
      <TextField
        fullWidth
        label="Button label"
        value={cta.label}
        onChange={(e) =>
          updateDraft((prev) => ({
            ...prev,
            cta: { ...prev.cta, label: e.target.value },
          }))
        }
        inputProps={{ "aria-label": "CTA button label" }}
      />
      <TextField
        fullWidth
        label="Destination URL"
        value={cta.url}
        onChange={(e) =>
          updateDraft((prev) => ({
            ...prev,
            cta: { ...prev.cta, url: e.target.value },
          }))
        }
        inputProps={{ "aria-label": "CTA destination URL" }}
      />
      <Box className="flex gap-4 flex-wrap">
        <Box className="flex items-center gap-1.5">
          <Box
            component="input"
            type="color"
            value={cta.backgroundColor}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              updateDraft((prev) => ({
                ...prev,
                cta: { ...prev.cta, backgroundColor: e.target.value },
              }))
            }
            aria-label="CTA background color picker"
            sx={{
              width: 36,
              height: 36,
              padding: 0,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
              cursor: "pointer",
              "&::-webkit-color-swatch-wrapper": { padding: 0 },
              "&::-webkit-color-swatch": { border: "none", borderRadius: 3 },
            }}
          />
          <TextField
            label="Background color"
            value={cta.backgroundColor}
            onChange={(e) =>
              updateDraft((prev) => ({
                ...prev,
                cta: { ...prev.cta, backgroundColor: e.target.value },
              }))
            }
            inputProps={{ "aria-label": "CTA background hex color", maxLength: 7 }}
            size="small"
            sx={{ width: 120 }}
          />
        </Box>
        <Box className="flex items-center gap-1.5">
          <Box
            component="input"
            type="color"
            value={cta.textColor}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              updateDraft((prev) => ({
                ...prev,
                cta: { ...prev.cta, textColor: e.target.value },
              }))
            }
            aria-label="CTA text color picker"
            sx={{
              width: 36,
              height: 36,
              padding: 0,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
              cursor: "pointer",
              "&::-webkit-color-swatch-wrapper": { padding: 0 },
              "&::-webkit-color-swatch": { border: "none", borderRadius: 3 },
            }}
          />
          <TextField
            label="Text color"
            value={cta.textColor}
            onChange={(e) =>
              updateDraft((prev) => ({
                ...prev,
                cta: { ...prev.cta, textColor: e.target.value },
              }))
            }
            inputProps={{ "aria-label": "CTA text hex color", maxLength: 7 }}
            size="small"
            sx={{ width: 120 }}
          />
        </Box>
      </Box>
    </Box>
  );
}
