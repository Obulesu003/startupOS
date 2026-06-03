import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { LeaveStatus } from "@prisma/client";
import {
  CreateLeaveTypeDto,
  ApplyLeaveDto,
  ApproveLeaveDto,
  UpdateLeaveBalanceDto,
} from "./dto";

@Injectable()
export class LeavesService {
  constructor(private readonly prisma: PrismaService) {}

  // Leave Types
  async getLeaveTypes(companyId: string) {
    return this.prisma.leaveType.findMany({
      where: { companyId },
      orderBy: { name: "asc" },
    });
  }

  async createLeaveType(dto: CreateLeaveTypeDto, companyId: string) {
    return this.prisma.leaveType.create({
      data: {
        name: dto.name,
        daysAllowed: dto.daysAllowed,
        carryForward: dto.carryForward ?? false,
        companyId,
      },
    });
  }

  async deleteLeaveType(id: string) {
    return this.prisma.leaveType.delete({ where: { id } });
  }

  // Leave Balances
  async getUserBalances(userId: string) {
    const year = new Date().getFullYear();
    return this.prisma.leaveBalance.findMany({
      where: { userId, year },
      include: { leaveType: true },
    });
  }

  async setBalance(dto: UpdateLeaveBalanceDto) {
    const year = dto.year || new Date().getFullYear();

    const existing = await this.prisma.leaveBalance.findUnique({
      where: {
        userId_leaveTypeId_year: {
          userId: dto.userId,
          leaveTypeId: dto.leaveTypeId,
          year,
        },
      },
    });

    if (existing) {
      return this.prisma.leaveBalance.update({
        where: { id: existing.id },
        data: { totalDays: dto.totalDays },
        include: { leaveType: true },
      });
    }

    return this.prisma.leaveBalance.create({
      data: {
        userId: dto.userId,
        leaveTypeId: dto.leaveTypeId,
        year,
        totalDays: dto.totalDays,
      },
      include: { leaveType: true },
    });
  }

  // Leave Requests
  async apply(userId: string, dto: ApplyLeaveDto) {
    const leaveType = await this.prisma.leaveType.findUnique({
      where: { id: dto.leaveTypeId },
    });
    if (!leaveType) throw new NotFoundException("Leave type not found");

    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);

    if (endDate < startDate) {
      throw new BadRequestException("End date must be after start date");
    }

    const days = this.calculateWorkingDays(startDate, endDate);

    // Check for overlapping requests
    const overlapping = await this.prisma.leaveRequest.findFirst({
      where: {
        userId,
        status: { not: LeaveStatus.CANCELLED },
        OR: [
          { startDate: { lte: endDate }, endDate: { gte: startDate } },
        ],
      },
    });

    if (overlapping) {
      throw new BadRequestException("You already have a leave request for these dates");
    }

    // Check balance
    const year = startDate.getFullYear();
    const balance = await this.prisma.leaveBalance.findUnique({
      where: {
        userId_leaveTypeId_year: {
          userId,
          leaveTypeId: dto.leaveTypeId,
          year,
        },
      },
    });

    if (balance) {
      const available = balance.totalDays - balance.usedDays - balance.pendingDays;
      if (days > available) {
        throw new BadRequestException(
          `Insufficient leave balance. Available: ${available} days, Requested: ${days} days`
        );
      }

      // Update pending days
      await this.prisma.leaveBalance.update({
        where: { id: balance.id },
        data: { pendingDays: { increment: days } },
      });
    }

    return this.prisma.leaveRequest.create({
      data: {
        userId,
        leaveTypeId: dto.leaveTypeId,
        startDate,
        endDate,
        days,
        reason: dto.reason,
      },
      include: {
        leaveType: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async getUserRequests(userId: string) {
    return this.prisma.leaveRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        leaveType: true,
        approver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async getRequests(
    companyId: string,
    filters: { status?: string; userId?: string }
  ) {
    const where: any = {
      user: { companyId },
    };

    if (filters.status) where.status = filters.status;
    if (filters.userId) where.userId = filters.userId;

    return this.prisma.leaveRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        leaveType: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            employeeId: true,
          },
        },
        approver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async approve(id: string, approverId: string, _dto: ApproveLeaveDto) {
    const request = await this.prisma.leaveRequest.findUnique({
      where: { id },
      include: { leaveType: true },
    });

    if (!request) throw new NotFoundException("Leave request not found");
    if (request.status !== LeaveStatus.PENDING) {
      throw new BadRequestException("Request is not pending");
    }

    const year = request.startDate.getFullYear();
    const balance = await this.prisma.leaveBalance.findUnique({
      where: {
        userId_leaveTypeId_year: {
          userId: request.userId,
          leaveTypeId: request.leaveTypeId,
          year,
        },
      },
    });

    if (balance) {
      await this.prisma.leaveBalance.update({
        where: { id: balance.id },
        data: {
          pendingDays: { decrement: request.days },
          usedDays: { increment: request.days },
        },
      });
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        status: LeaveStatus.APPROVED,
        approverId,
        approvedAt: new Date(),
      },
      include: {
        leaveType: true,
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async reject(id: string, approverId: string, dto: ApproveLeaveDto) {
    const request = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });

    if (!request) throw new NotFoundException("Leave request not found");
    if (request.status !== LeaveStatus.PENDING) {
      throw new BadRequestException("Request is not pending");
    }

    const year = request.startDate.getFullYear();
    const balance = await this.prisma.leaveBalance.findUnique({
      where: {
        userId_leaveTypeId_year: {
          userId: request.userId,
          leaveTypeId: request.leaveTypeId,
          year,
        },
      },
    });

    if (balance) {
      await this.prisma.leaveBalance.update({
        where: { id: balance.id },
        data: {
          pendingDays: { decrement: request.days },
        },
      });
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        status: LeaveStatus.REJECTED,
        approverId,
        approvedAt: new Date(),
        rejectionReason: dto.reason,
      },
      include: {
        leaveType: true,
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async cancel(id: string, userId: string) {
    const request = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });

    if (!request) throw new NotFoundException("Leave request not found");
    if (request.userId !== userId) {
      throw new ForbiddenException("You can only cancel your own requests");
    }
    if (request.status === LeaveStatus.CANCELLED) {
      throw new BadRequestException("Already cancelled");
    }

    // If pending, release pending days
    if (request.status === LeaveStatus.PENDING) {
      const year = request.startDate.getFullYear();
      const balance = await this.prisma.leaveBalance.findUnique({
        where: {
          userId_leaveTypeId_year: {
            userId: request.userId,
            leaveTypeId: request.leaveTypeId,
            year,
          },
        },
      });

      if (balance) {
        await this.prisma.leaveBalance.update({
          where: { id: balance.id },
          data: {
            pendingDays: { decrement: request.days },
          },
        });
      }
    }

    // If approved, restore used days
    if (request.status === LeaveStatus.APPROVED) {
      const year = request.startDate.getFullYear();
      const balance = await this.prisma.leaveBalance.findUnique({
        where: {
          userId_leaveTypeId_year: {
            userId: request.userId,
            leaveTypeId: request.leaveTypeId,
            year,
          },
        },
      });

      if (balance) {
        await this.prisma.leaveBalance.update({
          where: { id: balance.id },
          data: {
            usedDays: { decrement: request.days },
          },
        });
      }
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: { status: LeaveStatus.CANCELLED },
      include: {
        leaveType: true,
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async getCalendar(
    companyId: string,
    filters: { month: string; year: string }
  ) {
    const year = parseInt(filters.year);
    const month = parseInt(filters.month) - 1;
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 1);

    const requests = await this.prisma.leaveRequest.findMany({
      where: {
        user: { companyId },
        status: LeaveStatus.APPROVED,
        startDate: { lt: end },
        endDate: { gte: start },
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
        leaveType: { select: { name: true } },
      },
    });

    // Build a day-by-day calendar
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const calendar: any[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dateStr = date.toISOString().split("T")[0];
      const dayRequests = requests.filter((r) => {
        const rStart = new Date(r.startDate);
        const rEnd = new Date(r.endDate);
        return date >= rStart && date <= rEnd;
      });

      calendar.push({
        day: d,
        date: dateStr,
        weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        leaves: dayRequests.map((r) => ({
          userId: r.userId,
          userName: `${r.user.firstName} ${r.user.lastName}`,
          avatarUrl: r.user.avatarUrl,
          leaveType: r.leaveType.name,
        })),
      });
    }

    return { month: filters.month, year: filters.year, calendar };
  }

  private calculateWorkingDays(start: Date, end: Date): number {
    let count = 0;
    const current = new Date(start);
    while (current <= end) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) count++;
      current.setDate(current.getDate() + 1);
    }
    return count;
  }
}
