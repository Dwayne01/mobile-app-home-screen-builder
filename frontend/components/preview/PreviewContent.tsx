"use client";

import { useBuilder } from "@/contexts/BuilderContext";
import { Box, Typography, Button } from "@mui/material";

export function PreviewContent() {
  const { draftConfig } = useBuilder();
  const { carousel, textSection, cta } = draftConfig;

  return (
    <Box className="flex flex-col h-full overflow-auto">
      {carousel.images.length > 0 && (
        <Box className="overflow-x-auto flex gap-2 p-2 border-b border-gray-200">
          {carousel.images.map((img) => (
            <Box
              key={img.id}
              component="img"
              src={img.url || "https://via.placeholder.com/120x160?text=Image"}
              alt=""
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "https://via.placeholder.com/120x160?text=Broken";
              }}
              sx={{
                width: img.aspectRatio === "portrait" ? 80 : img.aspectRatio === "square" ? 100 : 140,
                height: img.aspectRatio === "portrait" ? 120 : img.aspectRatio === "square" ? 100 : 80,
                objectFit: "cover",
                flexShrink: 0,
              }}
            />
          ))}
        </Box>
      )}
      <Box className="p-4 flex-1">
        <Typography
          variant="h6"
          sx={{ color: textSection.titleColor }}
          gutterBottom
        >
          {textSection.title || "Title"}
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: textSection.descriptionColor }}
        >
          {textSection.description || "Description"}
        </Typography>
      </Box>
      <Box className="p-4">
        <Button
          fullWidth
          variant="contained"
          href={cta.url}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            backgroundColor: cta.backgroundColor,
            color: cta.textColor,
            "&:hover": { backgroundColor: cta.backgroundColor, opacity: 0.9 },
          }}
        >
          {cta.label || "CTA"}
        </Button>
      </Box>
    </Box>
  );
}
