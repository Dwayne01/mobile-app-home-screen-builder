import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { HomeScreenModule } from "./home-screen/home-screen.module";

@Module({
  imports: [PrismaModule, AuthModule, HomeScreenModule],
})
export class AppModule {}

