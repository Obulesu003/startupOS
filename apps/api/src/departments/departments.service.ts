import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateDepartmentDto, UpdateDepartmentDto } from "./dto";

@Injectable()
export class DepartmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId: string) {
    return this.prisma.department.findMany({
      where: { companyId },
      include: {
        _count: { select: { users: true } },
      },
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string, companyId: string) {
    const dept = await this.prisma.department.findFirst({
      where: { id, companyId },
      include: {
        users: {
          where: { isActive: true },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!dept) throw new NotFoundException("Department not found");
    return dept;
  }

  async create(dto: CreateDepartmentDto, companyId: string) {
    const existing = await this.prisma.department.findUnique({
      where: { name_companyId: { name: dto.name, companyId } },
    });

    if (existing) {
      throw new ConflictException("Department already exists");
    }

    return this.prisma.department.create({
      data: { name: dto.name, companyId },
    });
  }

  async update(id: string, dto: UpdateDepartmentDto, companyId: string) {
    const existing = await this.prisma.department.findFirst({
      where: { id, companyId },
    });
    if (!existing) throw new NotFoundException("Department not found");

    if (dto.name) {
      const nameExists = await this.prisma.department.findFirst({
        where: { name: dto.name, companyId, NOT: { id } },
      });
      if (nameExists) throw new ConflictException("Name already in use");
    }

    return this.prisma.department.update({
      where: { id },
      data: { name: dto.name },
    });
  }

  async remove(id: string, companyId: string) {
    const existing = await this.prisma.department.findFirst({
      where: { id, companyId },
      include: { users: { where: { isActive: true } } },
    });

    if (!existing) throw new NotFoundException("Department not found");
    if (existing.users.length > 0) {
      throw new BadRequestException("Cannot delete department with active employees");
    }

    return this.prisma.department.delete({ where: { id } });
  }
}
