import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
} from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UserRole } from "@prisma/client";
import { AttendanceService } from "./attendance.service";
import { CorrectAttendanceDto } from "./dto";

@Controller("attendance")
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post("clock-in")
  async clockIn(@CurrentUser("id") userId: string) {
    return this.attendanceService.clockIn(userId);
  }

  @Post("clock-out")
  async clockOut(@CurrentUser("id") userId: string) {
    return this.attendanceService.clockOut(userId);
  }

  @Get("my-today")
  async getMyToday(@CurrentUser("id") userId: string) {
    return this.attendanceService.getToday(userId);
  }

  @Get("my-records")
  async getMyRecords(
    @CurrentUser("id") userId: string,
    @Query("month") month?: string, // YYYY-MM
    @Query("year") year?: string,
  ) {
    return this.attendanceService.getRecords(userId, { month, year });
  }

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR, UserRole.MANAGER)
  async findAll(
    @CurrentUser("companyId") companyId: string,
    @Query("userId") userId?: string,
    @Query("month") month?: string,
    @Query("year") year?: string,
    @Query("from") from?: string,
    @Query("to") to?: string,
  ) {
    return this.attendanceService.findAll(companyId, {
      userId,
      month,
      year,
      from,
      to,
    });
  }

  @Get("summary")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR, UserRole.MANAGER)
  async getSummary(
    @CurrentUser("companyId") companyId: string,
    @Query("month") month: string,
    @Query("year") year: string,
    @Query("userId") userId?: string,
  ) {
    return this.attendanceService.getMonthlySummary(companyId, { month, year, userId });
  }

  @Put(":id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.FOUNDER, UserRole.HR)
  async correct(
    @Param("id") id: string,
    @Body() dto: CorrectAttendanceDto,
    @CurrentUser("id") adminId: string,
  ) {
    return this.attendanceService.correct(id, dto, adminId);
  }
}
