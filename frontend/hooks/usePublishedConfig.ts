"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { api } from "@/lib/api-client";
import type { HomeConfig } from "@/lib/config-schema";

type PublishedResponse = { config: HomeConfig };

export function usePublishedConfig() {
  return useQuery({
    queryKey: queryKeys.publishedConfig,
    queryFn: async () => {
      const data = await api.get<PublishedResponse>(
        "/home-screen/published",
        { noAuth: true }
      );
      return data.config;
    },
  });
}
