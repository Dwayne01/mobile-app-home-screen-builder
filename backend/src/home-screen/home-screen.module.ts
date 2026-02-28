import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { HomeScreenController } from "./home-screen.controller";
import { PublicHomeScreenController } from "./public-home-screen.controller";
import { HomeScreenService } from "./home-screen.service";

@Module({
  imports: [AuthModule],
  controllers: [PublicHomeScreenController, HomeScreenController],
  providers: [HomeScreenService],
})
export class HomeScreenModule {}

