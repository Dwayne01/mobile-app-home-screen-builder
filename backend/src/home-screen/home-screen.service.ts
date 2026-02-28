import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { HomeConfig } from "./home-config.schema";
import type {
  HomeScreenResponseDto,
  HomeScreenRevisionListItemDto,
  RestoreRevisionResponseDto,
  SaveRevisionResponseDto,
} from "./home-screen.dto";

@Injectable()
export class HomeScreenService {
  constructor(private readonly prisma: PrismaService) {}

  private async getOrCreateHomeScreen() {
    let homeScreen = await this.prisma.homeScreen.findFirst();
    if (!homeScreen) {
      homeScreen = await this.prisma.homeScreen.create({
        data: { name: "Default Home Screen" },
      });
    }
    return homeScreen;
  }

  async getCurrentHomeScreenData(): Promise<HomeScreenResponseDto> {
    const homeScreen = await this.getOrCreateHomeScreen();
    const revisions = await this.prisma.homeScreenRevision.findMany({
      where: { homeScreenId: homeScreen.id },
      orderBy: { version: "desc" },
    });
    const latest = revisions[0] ?? null;
    const published = homeScreen.publishedRevisionId
      ? revisions.find((r) => r.id === homeScreen.publishedRevisionId) ?? null
      : null;
    return {
      homeScreenId: homeScreen.id,
      publishedRevisionId: homeScreen.publishedRevisionId,
      latestRevision: latest
        ? {
            id: latest.id,
            version: latest.version,
            config: latest.config as HomeConfig,
            createdAt: latest.createdAt,
          }
        : null,
      publishedRevision: published
        ? {
            id: published.id,
            version: published.version,
            config: published.config as HomeConfig,
            createdAt: published.createdAt,
          }
        : null,
    };
  }

  async getRevisionsList(): Promise<HomeScreenRevisionListItemDto[]> {
    const homeScreen = await this.getOrCreateHomeScreen();
    return this.prisma.homeScreenRevision.findMany({
      where: { homeScreenId: homeScreen.id },
      orderBy: { version: "desc" },
      select: {
        id: true,
        version: true,
        isPublished: true,
        createdAt: true,
      },
    });
  }

  async getRevision(revisionId: string): Promise<{ id: string; version: number; config: HomeConfig; createdAt: Date } | null> {
    const homeScreen = await this.getOrCreateHomeScreen();
    const revision = await this.prisma.homeScreenRevision.findFirst({
      where: { id: revisionId, homeScreenId: homeScreen.id },
    });
    if (!revision) return null;
    return {
      id: revision.id,
      version: revision.version,
      config: revision.config as HomeConfig,
      createdAt: revision.createdAt,
    };
  }

  async saveRevision(config: HomeConfig): Promise<SaveRevisionResponseDto> {
    const homeScreen = await this.getOrCreateHomeScreen();
    const last = await this.prisma.homeScreenRevision.findFirst({
      where: { homeScreenId: homeScreen.id },
      orderBy: { version: "desc" },
    });
    const version = (last?.version ?? 0) + 1;
    const revision = await this.prisma.homeScreenRevision.create({
      data: {
        homeScreenId: homeScreen.id,
        version,
        config: config as object,
      },
    });
    return { revisionId: revision.id };
  }

  async publishRevision(
    revisionId: string
  ): Promise<{ ok: true } | { error: "Revision not found" }> {
    const homeScreen = await this.getOrCreateHomeScreen();
    const revision = await this.prisma.homeScreenRevision.findFirst({
      where: { id: revisionId, homeScreenId: homeScreen.id },
    });
    if (!revision) {
      return { error: "Revision not found" as const };
    }
    await this.prisma.$transaction([
      this.prisma.homeScreenRevision.updateMany({
        where: { homeScreenId: homeScreen.id },
        data: { isPublished: false },
      }),
      this.prisma.homeScreenRevision.update({
        where: { id: revisionId },
        data: { isPublished: true },
      }),
      this.prisma.homeScreen.update({
        where: { id: homeScreen.id },
        data: { publishedRevisionId: revisionId },
      }),
    ]);
    return { ok: true as const };
  }

  async restoreRevision(
    revisionId: string
  ): Promise<RestoreRevisionResponseDto | { error: "Revision not found" }> {
    const homeScreen = await this.getOrCreateHomeScreen();
    const source = await this.prisma.homeScreenRevision.findFirst({
      where: { id: revisionId, homeScreenId: homeScreen.id },
    });
    if (!source) {
      return { error: "Revision not found" as const };
    }
    const last = await this.prisma.homeScreenRevision.findFirst({
      where: { homeScreenId: homeScreen.id },
      orderBy: { version: "desc" },
    });
    const version = (last?.version ?? 0) + 1;
    const config = source.config as object;
    const revision = await this.prisma.homeScreenRevision.create({
      data: {
        homeScreenId: homeScreen.id,
        version,
        config,
      },
    });
    return { revisionId: revision.id, config: config as HomeConfig };
  }
}

