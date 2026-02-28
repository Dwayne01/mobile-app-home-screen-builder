import { z } from "zod";

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const carouselImageSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  aspectRatio: z.enum(["portrait", "landscape", "square"]),
});

export const carouselSchema = z.object({
  images: z.array(carouselImageSchema),
});

export const textSectionSchema = z.object({
  title: z.string(),
  description: z.string(),
  titleColor: z.string().regex(hexColorRegex, "Invalid hex color"),
  descriptionColor: z.string().regex(hexColorRegex, "Invalid hex color"),
});

export const ctaSchema = z.object({
  label: z.string(),
  url: z.string().url(),
  backgroundColor: z.string().regex(hexColorRegex, "Invalid hex color"),
  textColor: z.string().regex(hexColorRegex, "Invalid hex color"),
});

export const sectionKeySchema = z.enum(["carousel", "textSection", "cta"]);

export type SectionKey = z.infer<typeof sectionKeySchema>;

export const SECTION_LABELS: Record<SectionKey, string> = {
  carousel: "Carousel",
  textSection: "Text Section",
  cta: "CTA",
};

export const homeConfigSchema = z.object({
  carousel: carouselSchema,
  textSection: textSectionSchema,
  cta: ctaSchema,
  sectionOrder: z.array(sectionKeySchema).default(["carousel", "textSection", "cta"]),
});

export type CarouselImage = z.infer<typeof carouselImageSchema>;
export type CarouselConfig = z.infer<typeof carouselSchema>;
export type TextSectionConfig = z.infer<typeof textSectionSchema>;
export type CtaConfig = z.infer<typeof ctaSchema>;
export type HomeConfig = z.infer<typeof homeConfigSchema>;

export const defaultHomeConfig: HomeConfig = {
  carousel: { images: [] },
  textSection: {
    title: "Welcome",
    description: "Discover our collection",
    titleColor: "#000000",
    descriptionColor: "#333333",
  },
  cta: {
    label: "Shop Now",
    url: "https://example.com/shop",
    backgroundColor: "#1976d2",
    textColor: "#ffffff",
  },
  sectionOrder: ["carousel", "textSection", "cta"],
};

export function createCarouselImage(overrides?: Partial<CarouselImage>): CarouselImage {
  return {
    id: crypto.randomUUID(),
    url: "",
    aspectRatio: "landscape",
    ...overrides,
  };
}
