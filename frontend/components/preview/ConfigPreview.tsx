"use client";

import { Box, Typography, Button } from "@mui/material";
import type { HomeConfig, SectionKey } from "@/lib/config-schema";
import { defaultHomeConfig } from "@/lib/config-schema";

interface ConfigPreviewProps {
  config: HomeConfig;
}

export function ConfigPreview({ config }: ConfigPreviewProps) {
  const sectionOrder: SectionKey[] =
    config.sectionOrder ?? defaultHomeConfig.sectionOrder;

  return (
    <Box className="flex flex-col h-full overflow-auto">
      {sectionOrder.map((key) => {
        switch (key) {
          case "carousel":
            return <CarouselSection key={key} config={config} />;
          case "textSection":
            return <TextSectionPreview key={key} config={config} />;
          case "cta":
            return <CTAPreview key={key} config={config} />;
          default:
            return null;
        }
      })}
    </Box>
  );
}

function CarouselSection({ config }: ConfigPreviewProps) {
  const { carousel } = config;
  if (carousel.images.length === 0) return null;
  return (
    <Box className="overflow-x-auto flex gap-2 p-2 border-b border-gray-200">
      {carousel.images.map((img) => (
        <Box
          key={img.id}
          component="img"
          src={img.url || "https://via.placeholder.com/120x160?text=Image"}
          alt=""
          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
            e.currentTarget.src =
              "https://via.placeholder.com/120x160?text=Broken";
          }}
          sx={{
            width:
              img.aspectRatio === "portrait"
                ? 80
                : img.aspectRatio === "square"
                  ? 100
                  : 140,
            height:
              img.aspectRatio === "portrait"
                ? 120
                : img.aspectRatio === "square"
                  ? 100
                  : 80,
            objectFit: "cover",
            flexShrink: 0,
          }}
        />
      ))}
    </Box>
  );
}

function TextSectionPreview({ config }: ConfigPreviewProps) {
  const { textSection } = config;
  return (
    <Box className="p-4 flex-1">
      <Typography
        variant="h6"
        sx={{ color: textSection.titleColor }}
        gutterBottom
      >
        {textSection.title || "Title"}
      </Typography>
      <Typography variant="body2" sx={{ color: textSection.descriptionColor }}>
        {textSection.description || "Description"}
      </Typography>
    </Box>
  );
}

function CTAPreview({ config }: ConfigPreviewProps) {
  const { cta } = config;
  return (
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
  );
}
