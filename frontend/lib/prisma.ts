import { PrismaClient } from "@prisma/client";
import type { HomeConfig } from "./config-schema";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export type { HomeConfig };
