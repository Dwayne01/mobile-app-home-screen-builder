"use client";

import { useBuilder } from "@/contexts/BuilderContext";
import { DeviceFrame } from "./DeviceFrame";

export function MobileFrame() {
  const { draftConfig } = useBuilder();
  return <DeviceFrame config={draftConfig} />;
}
