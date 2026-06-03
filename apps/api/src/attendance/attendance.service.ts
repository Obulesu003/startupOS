import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AttendanceStatus } from "@prisma/client";
import { CorrectAttendanceDto } from "./dto";

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private getTodayDate() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  private calculateStatus(clockIn: Date): AttendanceStatus {
    const hour = clockIn.getHours();
    const minute = clockIn.getMinutes();
    // Late if after 9:30 AM
    if (hour > 9 || (hour === 9 && minute > 30)) {
      return AttendanceStatus.LATE;
    }
    return AttendanceStatus.PRESENT;
  }

  private calculateWorkHours(clockIn: Date, clockOut: Date): number {
    const diffMs = clockOut.getTime() - clockIn.getTime();
    return Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
  }

  async clockIn(userId: string) {
    const today = this.getTodayDate();

    const existing = await this.prisma.attendance.findUnique({
      where: { userId_date: { userId, date: today } },
    });

    if (existing?.clockIn) {
      throw new BadRequestException("Already clocked in today");
    }

    const now = new Date();
    const status = this.calculateStatus(now);

    if (existing) {
      return this.prisma.attendance.update({
        where: { id: existing.id },
        data: { clockIn: now, status },
        include: { user: { select: { firstName: true, lastName: true } } },
      });
    }

    return this.prisma.attendance.create({
      data: { userId, date: today, clockIn: now, status },
      include: { user: { select: { firstName: true, lastName: true } } },
    });
  }

  async clockOut(userId: string) {
    const today = this.getTodayDate();

    const record = await this.prisma.attendance.findUnique({
      where: { userId_date: { userId, date: today } },
    });

    if (!record || !record.clockIn) {
      throw new BadRequestException("You must clock in first");
    }

    if (record.clockOut) {
      throw new BadRequestException("Already clocked out today");
    }

    const now = new Date();
    const workHours = this.calculateWorkHours(record.clockIn, now);

    // Half day if less than 4 hours
    const status = workHours < 4 ? AttendanceStatus.HALF_DAY : record.status;

    return this.prisma.attendance.update({
      where: { id: record.id },
      data: { clockOut: now, workHours, status },
      include: { user: { select: { firstName: true, lastName: true } } },
    });
  }

  async getToday(userId: string) {
    const today = this.getTodayDate();
    return this.prisma.attendance.findUnique({
      where: { userId_date: { userId, date: today } },
      include: { user: { select: { firstName: true, lastName: true } } },
    });
  }

  async getRecords(
    userId: string,
    filters: { month?: string; year?: string }
  ) {
    const where: any = { userId };

    if (filters.month && filters.year) {
      const year = parseInt(filters.year);
      const month = parseInt(filters.month) - 1;
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 1);
      where.date = { gte: start, lt: end };
    } else if (filters.year) {
      const year = parseInt(filters.year);
      where.date = {
        gte: new Date(year, 0, 1),
        lt: new Date(year + 1, 0, 1),
      };
    }

    return this.prisma.attendance.findMany({
      where,
      orderBy: { date: "desc" },
      include: { user: { select: { firstName: true, lastName: true } } },
    });
  }

  async findAll(
    companyId: string,
    filters: {
      userId?: string;
      month?: string;
      year?: string;
      from?: string;
      to?: string;
    }
  ) {
    const where: any = {
      user: { companyId },
    };

    if (filters.userId) where.userId = filters.userId;

    if (filters.from && filters.to) {
      where.date = {
        gte: new Date(filters.from),
        lte: new Date(filters.to),
      };
    } else if (filters.month && filters.year) {
      const year = parseInt(filters.year);
      const month = parseInt(filters.month) - 1;
      where.date = {
        gte: new Date(year, month, 1),
        lt: new Date(year, month + 1, 1),
      };
    }

    return this.prisma.attendance.findMany({
      where,
      orderBy: { date: "desc" },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            employeeId: true,
            avatarUrl: true,
          },
        },
      },
      take: 500,
    });
  }

  async getMonthlySummary(
    companyId: string,
    filters: { month: string; year: string; userId?: string }
  ) {
    const year = parseInt(filters.year);
    const month = parseInt(filters.month) - 1;
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 1);

    const where: any = {
      user: { companyId, isActive: true },
      date: { gte: start, lt: end },
    };

    if (filters.userId) where.userId = filters.userId;

    const records = await this.prisma.attendance.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            employeeId: true,
          },
        },
      },
    });

    // Group by user
    const byUser = new Map<string, any>();
    for (const r of records) {
      const uid = r.userId;
      if (!byUser.has(uid)) {
        byUser.set(uid, {
          user: r.user,
          present: 0,
          absent: 0,
          late: 0,
          halfDay: 0,
          totalWorkHours: 0,
          daysWorked: 0,
        });
      }
      const s = byUser.get(uid);
      if (r.status === AttendanceStatus.PRESENT) s.present++;
      if (r.status === AttendanceStatus.ABSENT) s.absent++;
      if (r.status === AttendanceStatus.LATE) s.late++;
      if (r.status === AttendanceStatus.HALF_DAY) s.halfDay++;
      if (r.workHours) {
        s.totalWorkHours += r.workHours;
        s.daysWorked++;
      }
    }

    // Calculate working days in month
    const workingDays = this.getWorkingDaysInMonth(year, month);

    return {
      period: `${filters.year}-${filters.month.padStart(2, "0")}`,
      workingDays,
      employeeCount: byUser.size,
      summaries: Array.from(byUser.values()).map((s) => ({
        ...s,
        avgWorkHours: s.daysWorked > 0
          ? Math.round((s.totalWorkHours / s.daysWorked) * 100) / 100
          : 0,
      })),
    };
  }

  async correct(id: string, dto: CorrectAttendanceDto, adminId: string) {
    const record = await this.prisma.attendance.findUnique({
      where: { id },
    });

    if (!record) throw new NotFoundException("Attendance record not found");

    const data: any = { correctedBy: adminId };

    if (dto.clockIn !== undefined) {
      data.clockIn = dto.clockIn ? new Date(dto.clockIn) : null;
    }
    if (dto.clockOut !== undefined) {
      data.clockOut = dto.clockOut ? new Date(dto.clockOut) : null;
    }
    if (dto.status) {
      data.status = dto.status;
    }
    if (dto.notes !== undefined) {
      data.notes = dto.notes;
    }

    // Recalculate work hours if both times are present
    if (data.clockIn && data.clockOut) {
      data.workHours = this.calculateWorkHours(data.clockIn, data.clockOut);
    } else if (data.clockIn === null || data.clockOut === null) {
      data.workHours = null;
    }

    return this.prisma.attendance.update({
      where: { id },
      data,
      include: { user: { select: { firstName: true, lastName: true } } },
    });
  }

  private getWorkingDaysInMonth(year: number, month: number): number {
    let count = 0;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const day = new Date(year, month, d).getDay();
      if (day !== 0 && day !== 6) count++;
    }
    return count;
  }
}
