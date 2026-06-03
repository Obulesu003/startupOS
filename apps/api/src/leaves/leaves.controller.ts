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
import { LeavesService } from "./leaves.service";
import {
  CreateLeaveTypeDto,
  ApplyLeaveDto,
  ApproveLeaveDto,
  UpdateLeaveBalanceDto,
} from "./dto";

@Controller("leaves")
export class LeavesController {
  constructor(private readonly leavesService: LeavesService) {}

  // Leave Types
  @Get("types")
  async getLeaveTypes(@CurrentUser("companyId") companyId: string) {
    return this.leavesService.getLeaveTypes(companyId);
  }

  @Post("types")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async createLeaveType(
    @Body() dto: CreateLeaveTypeDto,
    @CurrentUser("companyId") companyId: string
  ) {
    return this.leavesService.createLeaveType(dto, companyId);
  }

  @Delete("types/:id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async deleteLeaveType(@Param("id") id: string) {
    return this.leavesService.deleteLeaveType(id);
  }

  // Leave Balances
  @Get("balances")
  async getMyBalances(@CurrentUser("id") userId: string) {
    return this.leavesService.getUserBalances(userId);
  }

  @Get("balances/:userId")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async getUserBalances(@Param("userId") userId: string) {
    return this.leavesService.getUserBalances(userId);
  }

  @Post("balances")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async setBalance(@Body() dto: UpdateLeaveBalanceDto) {
    return this.leavesService.setBalance(dto);
  }

  // Leave Requests
  @Get("my-requests")
  async getMyRequests(@CurrentUser("id") userId: string) {
    return this.leavesService.getUserRequests(userId);
  }

  @Post("apply")
  async apply(
    @Body() dto: ApplyLeaveDto,
    @CurrentUser("id") userId: string
  ) {
    return this.leavesService.apply(userId, dto);
  }

  @Get("requests")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR, UserRole.MANAGER)
  async getPendingRequests(
    @CurrentUser("companyId") companyId: string,
    @Query("status") status?: string,
    @Query("userId") userId?: string
  ) {
    return this.leavesService.getRequests(companyId, { status, userId });
  }

  @Put("requests/:id/approve")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR, UserRole.MANAGER)
  async approve(
    @Param("id") id: string,
    @Body() dto: ApproveLeaveDto,
    @CurrentUser("id") approverId: string
  ) {
    return this.leavesService.approve(id, approverId, dto);
  }

  @Put("requests/:id/reject")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR, UserRole.MANAGER)
  async reject(
    @Param("id") id: string,
    @Body() dto: ApproveLeaveDto,
    @CurrentUser("id") approverId: string
  ) {
    return this.leavesService.reject(id, approverId, dto);
  }

  @Delete("requests/:id/cancel")
  async cancel(
    @Param("id") id: string,
    @CurrentUser("id") userId: string
  ) {
    return this.leavesService.cancel(id, userId);
  }

  // Calendar
  @Get("calendar")
  async getCalendar(
    @CurrentUser("companyId") companyId: string,
    @Query("month") month: string,
    @Query("year") year: string
  ) {
    return this.leavesService.getCalendar(companyId, { month, year });
  }
}
