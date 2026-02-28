import * as dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { defaultHomeConfig } from "../src/home-screen/home-config.schema";

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  // --- Seed admin user ---
  const adminEmail = "admin@admin.com";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        role: "ADMIN",
      },
    });
    console.log(`Seeded admin user: ${adminEmail} / admin123`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // --- Seed default home screen ---
  let homeScreen = await prisma.homeScreen.findFirst();
  if (!homeScreen) {
    homeScreen = await prisma.homeScreen.create({
      data: { name: "Default Home Screen" },
    });
  }

  const existing = await prisma.homeScreenRevision.findFirst({
    where: { homeScreenId: homeScreen.id },
    orderBy: { version: "desc" },
  });

  if (!existing) {
    await prisma.homeScreenRevision.create({
      data: {
        homeScreenId: homeScreen.id,
        version: 1,
        config: defaultHomeConfig as object,
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });

