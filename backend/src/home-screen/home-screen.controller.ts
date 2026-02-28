import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { HomeScreenService } from "./home-screen.service";
import { homeConfigSchema, type HomeConfig } from "./home-config.schema";
import type {
  HomeScreenResponseDto,
  HomeScreenRevisionListItemDto,
  RestoreRevisionResponseDto,
  SaveRevisionResponseDto,
} from "./home-screen.dto";

@Controller("home-screen")
@UseGuards(AuthGuard)
export class HomeScreenController {
  constructor(private readonly homeScreenService: HomeScreenService) {}

  @Get()
  async getCurrent(): Promise<HomeScreenResponseDto> {
    return this.homeScreenService.getCurrentHomeScreenData();
  }

  @Get("revisions")
  async listRevisions(): Promise<HomeScreenRevisionListItemDto[]> {
    return this.homeScreenService.getRevisionsList();
  }

  @Get("revisions/:revisionId")
  async getRevision(@Param("revisionId") revisionId: string) {
    const revision = await this.homeScreenService.getRevision(revisionId);
    if (!revision) {
      throw new NotFoundException({ error: "Revision not found" });
    }
    return revision;
  }

  @Post("revisions")
  @UseGuards(RolesGuard)
  @Roles("EDITOR")
  async saveRevision(@Body() body: unknown): Promise<SaveRevisionResponseDto> {
    const parsed = homeConfigSchema.safeParse(
      typeof body === "object" && body !== null && "data" in body
        ? (body as { data: unknown }).data
        : body
    );

    if (!parsed.success) {
      throw new BadRequestException({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
    }

    return this.homeScreenService.saveRevision(parsed.data as HomeConfig);
  }

  @Post("revisions/:revisionId/publish")
  @UseGuards(RolesGuard)
  @Roles("EDITOR")
  async publishRevision(
    @Param("revisionId") revisionId: string
  ): Promise<{ ok: true }> {
    const result = await this.homeScreenService.publishRevision(revisionId);
    if ("error" in result) {
      throw new NotFoundException({ error: result.error });
    }
    return { ok: true as const };
  }

  @Post("revisions/:revisionId/restore")
  @UseGuards(RolesGuard)
  @Roles("EDITOR")
  async restoreRevision(
    @Param("revisionId") revisionId: string
  ): Promise<RestoreRevisionResponseDto> {
    const result = await this.homeScreenService.restoreRevision(revisionId);
    if ("error" in result) {
      throw new NotFoundException({ error: result.error });
    }
    return {
      revisionId: result.revisionId,
      config: result.config,
    };
  }
}

