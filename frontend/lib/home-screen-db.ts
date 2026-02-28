import { prisma } from "./prisma";
import type { HomeConfig } from "./config-schema";

export async function getOrCreateHomeScreen() {
  let homeScreen = await prisma.homeScreen.findFirst();
  if (!homeScreen) {
    homeScreen = await prisma.homeScreen.create({
      data: { name: "Default Home Screen" },
    });
  }
  return homeScreen;
}

export async function getCurrentHomeScreenData() {
  const homeScreen = await getOrCreateHomeScreen();
  const revisions = await prisma.homeScreenRevision.findMany({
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
      ? { id: latest.id, version: latest.version, config: latest.config as HomeConfig, createdAt: latest.createdAt }
      : null,
    publishedRevision: published
      ? { id: published.id, version: published.version, config: published.config as HomeConfig, createdAt: published.createdAt }
      : null,
  };
}

export async function getRevisionsList() {
  const homeScreen = await getOrCreateHomeScreen();
  return prisma.homeScreenRevision.findMany({
    where: { homeScreenId: homeScreen.id },
    orderBy: { version: "desc" },
    select: { id: true, version: true, isPublished: true, createdAt: true },
  });
}

export async function saveRevision(config: HomeConfig) {
  const homeScreen = await getOrCreateHomeScreen();
  const last = await prisma.homeScreenRevision.findFirst({
    where: { homeScreenId: homeScreen.id },
    orderBy: { version: "desc" },
  });
  const version = (last?.version ?? 0) + 1;
  const revision = await prisma.homeScreenRevision.create({
    data: { homeScreenId: homeScreen.id, version, config: config as object },
  });
  return { revisionId: revision.id };
}

export async function publishRevision(revisionId: string) {
  const homeScreen = await getOrCreateHomeScreen();
  const revision = await prisma.homeScreenRevision.findFirst({
    where: { id: revisionId, homeScreenId: homeScreen.id },
  });
  if (!revision) {
    return { error: "Revision not found" as const };
  }
  await prisma.$transaction([
    prisma.homeScreenRevision.updateMany({
      where: { homeScreenId: homeScreen.id },
      data: { isPublished: false },
    }),
    prisma.homeScreenRevision.update({
      where: { id: revisionId },
      data: { isPublished: true },
    }),
    prisma.homeScreen.update({
      where: { id: homeScreen.id },
      data: { publishedRevisionId: revisionId },
    }),
  ]);
  return { ok: true as const };
}

export async function restoreRevision(revisionId: string) {
  const homeScreen = await getOrCreateHomeScreen();
  const source = await prisma.homeScreenRevision.findFirst({
    where: { id: revisionId, homeScreenId: homeScreen.id },
  });
  if (!source) {
    return { error: "Revision not found" as const };
  }
  const last = await prisma.homeScreenRevision.findFirst({
    where: { homeScreenId: homeScreen.id },
    orderBy: { version: "desc" },
  });
  const version = (last?.version ?? 0) + 1;
  const config = source.config as object;
  const revision = await prisma.homeScreenRevision.create({
    data: {
      homeScreenId: homeScreen.id,
      version,
      config,
    },
  });
  return { revisionId: revision.id, config: config as HomeConfig };
}
