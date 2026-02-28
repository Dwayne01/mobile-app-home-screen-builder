"use client";

import { useEffect, useRef } from "react";
import { useHomeScreen } from "@/hooks/useHomeScreen";
import { useBuilder } from "@/contexts/BuilderContext";
import { defaultHomeConfig } from "@/lib/config-schema";

export function HydrateDraftFromServer() {
  const { data, isSuccess } = useHomeScreen();
  const { setDraft } = useBuilder();
  const hasHydrated = useRef(false);

  useEffect(() => {
    if (!isSuccess || !data || hasHydrated.current) return;
    hasHydrated.current = true;
    const config = data.latestRevision?.config ?? data.publishedRevision?.config ?? defaultHomeConfig;
    setDraft(config);
  }, [data, isSuccess, setDraft]);

  return null;
}
