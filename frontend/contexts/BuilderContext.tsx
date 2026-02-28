"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { HomeConfig, SectionKey } from "@/lib/config-schema";
import { defaultHomeConfig } from "@/lib/config-schema";

type BuilderContextValue = {
  draftConfig: HomeConfig;
  updateDraft: (config: HomeConfig | ((prev: HomeConfig) => HomeConfig)) => void;
  setDraft: (config: HomeConfig) => void;
  reorderSections: (newOrder: SectionKey[]) => void;
};

const BuilderContext = createContext<BuilderContextValue | null>(null);

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [draftConfig, setDraftConfig] = useState<HomeConfig>(defaultHomeConfig);

  const updateDraft = useCallback(
    (config: HomeConfig | ((prev: HomeConfig) => HomeConfig)) => {
      setDraftConfig((prev) =>
        typeof config === "function" ? config(prev) : config
      );
    },
    []
  );

  const setDraft = useCallback((config: HomeConfig) => {
    setDraftConfig(config);
  }, []);

  const reorderSections = useCallback((newOrder: SectionKey[]) => {
    setDraftConfig((prev) => ({ ...prev, sectionOrder: newOrder }));
  }, []);

  return (
    <BuilderContext.Provider value={{ draftConfig, updateDraft, setDraft, reorderSections }}>
      {children}
    </BuilderContext.Provider>
  );
}

export function useBuilder() {
  const ctx = useContext(BuilderContext);
  if (!ctx) throw new Error("useBuilder must be used within BuilderProvider");
  return ctx;
}
