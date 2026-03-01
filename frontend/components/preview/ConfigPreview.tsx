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
    <Box className="flex flex-col min-h-full">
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
  const hasDescription =
    textSection.description &&
    textSection.description !== "<p><br></p>" &&
    textSection.description !== "";

  return (
    <Box className="p-4" sx={{ overflowWrap: "break-word", wordBreak: "break-word" }}>
      <Typography
        variant="h6"
        sx={{ color: textSection.titleColor }}
        gutterBottom
      >
        {textSection.title || "Title"}
      </Typography>
      {hasDescription ? (
        <Box
          sx={{
            color: textSection.descriptionColor,
            fontSize: "0.875rem",
            lineHeight: 1.6,
            overflowWrap: "break-word",
            wordBreak: "break-word",
            "& p": { margin: 0, marginBottom: "0.25em" },
            "& p:last-child": { marginBottom: 0 },
            "& strong": { fontWeight: 700 },
            "& em": { fontStyle: "italic" },
            "& u": { textDecoration: "underline" },
            "& a": { color: "inherit", textDecoration: "underline" },
            "& ul, & ol": {
              margin: "0.25em 0",
              paddingLeft: "1.5em",
              listStylePosition: "outside",
            },
            "& ul": { listStyleType: "disc" },
            "& ol": { listStyleType: "decimal" },
            "& li": { marginBottom: "0.15em", display: "list-item" },
            "& li[data-list='ordered']": { listStyleType: "decimal" },
            "& li[data-list='bullet']": { listStyleType: "disc" },
            "& h1": { fontSize: "1.5rem", fontWeight: 700, margin: "0.5em 0 0.25em" },
            "& h2": { fontSize: "1.25rem", fontWeight: 700, margin: "0.5em 0 0.25em" },
            "& h3": { fontSize: "1.1rem", fontWeight: 600, margin: "0.4em 0 0.2em" },
            "& blockquote": {
              borderLeft: "3px solid",
              borderColor: "divider",
              paddingLeft: "0.75em",
              margin: "0.5em 0",
              fontStyle: "italic",
            },
            "& pre": {
              backgroundColor: "grey.100",
              borderRadius: 1,
              padding: "0.5em",
              fontSize: "0.8rem",
              overflowX: "auto",
            },
            "& code": {
              backgroundColor: "grey.100",
              borderRadius: "3px",
              padding: "0.1em 0.3em",
              fontSize: "0.85em",
            },
          }}
          dangerouslySetInnerHTML={{ __html: textSection.description }}
        />
      ) : (
        <Typography variant="body2" sx={{ color: textSection.descriptionColor }}>
          Description
        </Typography>
      )}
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
