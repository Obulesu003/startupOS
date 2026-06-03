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
import { EmployeesService } from "./employees.service";
import { CreateEmployeeDto, UpdateEmployeeDto, UpdateProfileDto } from "./dto";

@Controller("employees")
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR, UserRole.MANAGER)
  async findAll(
    @CurrentUser("companyId") companyId: string,
    @Query("search") search?: string,
    @Query("departmentId") departmentId?: string,
    @Query("designationId") designationId?: string,
    @Query("role") role?: UserRole
  ) {
    return this.employeesService.findAll(companyId, {
      search,
      departmentId,
      designationId,
      role,
    });
  }

  @Get("me")
  async getMyProfile(@CurrentUser("id") userId: string) {
    return this.employeesService.findById(userId);
  }

  @Get("hierarchy")
  async getHierarchy(@CurrentUser("companyId") companyId: string) {
    return this.employeesService.getHierarchy(companyId);
  }

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.employeesService.findById(id, companyId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async create(
    @Body() dto: CreateEmployeeDto,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.employeesService.create(dto, companyId);
  }

  @Put("me")
  async updateMyProfile(
    @CurrentUser("id") userId: string,
    @Body() dto: UpdateProfileDto
  ) {
    return this.employeesService.update(userId, dto);
  }

  @Put(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateEmployeeDto,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.employeesService.update(id, dto, companyId);
  }

  @Delete(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async remove(
    @Param("id") id: string,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.employeesService.deactivate(id, companyId);
  }
}
