"use client";

import { TextField, Box, Typography } from "@mui/material";
import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useBuilder } from "@/contexts/BuilderContext";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block"],
    ["link"],
    ["clean"],
  ],
};

const QUILL_FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "list",
  "blockquote",
  "code-block",
  "link",
];

export function TextSectionEditor() {
  const { draftConfig, updateDraft } = useBuilder();
  const { textSection } = draftConfig;

  const handleDescriptionChange = useMemo(
    () => (value: string) => {
      updateDraft((prev) => ({
        ...prev,
        textSection: { ...prev.textSection, description: value },
      }));
    },
    [updateDraft],
  );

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

      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>
          Description
        </Typography>
        <ReactQuill
          theme="snow"
          value={textSection.description}
          onChange={handleDescriptionChange}
          modules={QUILL_MODULES}
          formats={QUILL_FORMATS}
          placeholder="Enter description…"
        />
      </Box>

      <Box className="flex gap-4 flex-wrap">
        <Box className="flex items-center gap-1.5">
          <Box
            component="input"
            type="color"
            value={textSection.titleColor}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              updateDraft((prev) => ({
                ...prev,
                textSection: { ...prev.textSection, titleColor: e.target.value },
              }))
            }
            aria-label="Title color picker"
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
            sx={{ width: 120 }}
          />
        </Box>
        <Box className="flex items-center gap-1.5">
          <Box
            component="input"
            type="color"
            value={textSection.descriptionColor}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              updateDraft((prev) => ({
                ...prev,
                textSection: { ...prev.textSection, descriptionColor: e.target.value },
              }))
            }
            aria-label="Description color picker"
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
            sx={{ width: 120 }}
          />
        </Box>
      </Box>
    </Box>
  );
}
