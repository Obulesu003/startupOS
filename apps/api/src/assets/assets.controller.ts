import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UserRole } from "@prisma/client";
import { AssetsService } from "./assets.service";
import { CreateAssetDto, UpdateAssetDto, AssignAssetDto, ReturnAssetDto } from "./dto";

@Controller("assets")
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get()
  async findAll(
    @CurrentUser("companyId") companyId: string,
    @Query("status") status?: string,
    @Query("type") type?: string,
    @Query("search") search?: string,
  ) {
    return this.assetsService.findAll(companyId, { status, type, search });
  }

  @Get("types")
  async getAssetTypes(@CurrentUser("companyId") companyId: string) {
    return this.assetsService.getAssetTypes(companyId);
  }

  @Get("my-assets")
  async getMyAssets(@CurrentUser("id") userId: string) {
    return this.assetsService.getUserAssets(userId);
  }

  @Get("history/:assetId")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async getAssetHistory(@Param("assetId") assetId: string) {
    return this.assetsService.getAssetHistory(assetId);
  }

  @Get("user/:userId")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async getUserAssetHistory(
    @Param("userId") userId: string,
  ) {
    return this.assetsService.getUserAssets(userId);
  }

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string,
  ) {
    return this.assetsService.findById(id, companyId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async create(
    @Body() dto: CreateAssetDto,
    @CurrentUser("companyId") companyId: string,
  ) {
    return this.assetsService.create(dto, companyId);
  }

  @Put(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateAssetDto,
    @CurrentUser("companyId") companyId: string,
  ) {
    return this.assetsService.update(id, dto, companyId);
  }

  @Delete(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async remove(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string,
  ) {
    return this.assetsService.remove(id, companyId);
  }

  @Post(":id/assign")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async assign(
    @Param("id") id: string,
    @Body() dto: AssignAssetDto,
  ) {
    return this.assetsService.assign(id, dto);
  }

  @Post(":id/return")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async returnAsset(
    @Param("id") id: string,
    @Body() dto: ReturnAssetDto,
  ) {
    return this.assetsService.returnAsset(id, dto);
  }
}
