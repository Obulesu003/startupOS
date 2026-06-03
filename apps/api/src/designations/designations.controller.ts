import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UserRole } from "@prisma/client";
import { DesignationsService } from "./designations.service";
import { CreateDesignationDto, UpdateDesignationDto } from "./dto";

@Controller("designations")
export class DesignationsController {
  constructor(private readonly designationsService: DesignationsService) {}

  @Get()
  async findAll(@CurrentUser("companyId") companyId: string) {
    return this.designationsService.findAll(companyId);
  }

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.designationsService.findById(id, companyId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async create(
    @Body() dto: CreateDesignationDto,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.designationsService.create(dto, companyId);
  }

  @Put(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateDesignationDto,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.designationsService.update(id, dto, companyId);
  }

  @Delete(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async remove(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.designationsService.remove(id, companyId);
  }
}
