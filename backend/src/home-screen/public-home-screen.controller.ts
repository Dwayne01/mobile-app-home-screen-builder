import { Controller, Get, NotFoundException } from "@nestjs/common";
import { HomeScreenService } from "./home-screen.service";

@Controller("home-screen")
export class PublicHomeScreenController {
  constructor(private readonly homeScreenService: HomeScreenService) {}

  @Get("published")
  async getPublished() {
    const data = await this.homeScreenService.getCurrentHomeScreenData();
    if (!data.publishedRevision) {
      throw new NotFoundException({ error: "No published version available" });
    }
    return { config: data.publishedRevision.config };
  }
}
