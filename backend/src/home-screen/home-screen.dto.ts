import type { HomeConfig } from "./home-config.schema";

export interface HomeScreenRevisionDto {
  id: string;
  version: number;
  config: HomeConfig;
  createdAt: Date;
}

export interface HomeScreenResponseDto {
  homeScreenId: string;
  publishedRevisionId: string | null;
  latestRevision: HomeScreenRevisionDto | null;
  publishedRevision: HomeScreenRevisionDto | null;
}

export interface HomeScreenRevisionListItemDto {
  id: string;
  version: number;
  isPublished: boolean;
  createdAt: Date;
}

export interface SaveRevisionResponseDto {
  revisionId: string;
}

export interface RestoreRevisionResponseDto {
  revisionId: string;
  config: HomeConfig;
}

