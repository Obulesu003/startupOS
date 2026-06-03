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
import { DepartmentsService } from "./departments.service";
import { CreateDepartmentDto, UpdateDepartmentDto } from "./dto";

@Controller("departments")
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  async findAll(@CurrentUser("companyId") companyId: string) {
    return this.departmentsService.findAll(companyId);
  }

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.departmentsService.findById(id, companyId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async create(
    @Body() dto: CreateDepartmentDto,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.departmentsService.create(dto, companyId);
  }

  @Put(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateDepartmentDto,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.departmentsService.update(id, dto, companyId);
  }

  @Delete(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async remove(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.departmentsService.remove(id, companyId);
  }
}
