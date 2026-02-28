"use client";

import { TextField, Box } from "@mui/material";
import { useBuilder } from "@/contexts/BuilderContext";

export function TextSectionEditor() {
  const { draftConfig, updateDraft } = useBuilder();
  const { textSection } = draftConfig;

  return (
    <Box className="space-y-4">
      <TextField
        fullWidth
        label="Title"
        value={textSection.title}
        onChange={(e) =>
          updateDraft((prev) => ({
            ...prev,
            textSection: { ...prev.textSection, title: e.target.value },
          }))
        }
        inputProps={{ "aria-label": "Section title" }}
      />
      <TextField
        fullWidth
        multiline
        minRows={2}
        label="Description"
        value={textSection.description}
        onChange={(e) =>
          updateDraft((prev) => ({
            ...prev,
            textSection: { ...prev.textSection, description: e.target.value },
          }))
        }
        inputProps={{ "aria-label": "Section description" }}
      />
      <Box className="flex gap-4 flex-wrap">
        <TextField
          label="Title color"
          value={textSection.titleColor}
          onChange={(e) =>
            updateDraft((prev) => ({
              ...prev,
              textSection: { ...prev.textSection, titleColor: e.target.value },
            }))
          }
          inputProps={{ "aria-label": "Title hex color", maxLength: 7 }}
          size="small"
        />
        <TextField
          label="Description color"
          value={textSection.descriptionColor}
          onChange={(e) =>
            updateDraft((prev) => ({
              ...prev,
              textSection: { ...prev.textSection, descriptionColor: e.target.value },
            }))
          }
          inputProps={{ "aria-label": "Description hex color", maxLength: 7 }}
          size="small"
        />
      </Box>
    </Box>
  );
}
