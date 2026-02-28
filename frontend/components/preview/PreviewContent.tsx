"use client";

import { useBuilder } from "@/contexts/BuilderContext";
import { ConfigPreview } from "./ConfigPreview";

export function PreviewContent() {
  const { draftConfig } = useBuilder();
  return <ConfigPreview config={draftConfig} />;
}
