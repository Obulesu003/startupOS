import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateDesignationDto, UpdateDesignationDto } from "./dto";

@Injectable()
export class DesignationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId: string) {
    return this.prisma.designation.findMany({
      where: { companyId },
      include: {
        _count: { select: { users: true } },
      },
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string, companyId: string) {
    const desig = await this.prisma.designation.findFirst({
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

    if (!desig) throw new NotFoundException("Designation not found");
    return desig;
  }

  async create(dto: CreateDesignationDto, companyId: string) {
    const existing = await this.prisma.designation.findUnique({
      where: { name_companyId: { name: dto.name, companyId } },
    });

    if (existing) {
      throw new ConflictException("Designation already exists");
    }

    return this.prisma.designation.create({
      data: { name: dto.name, companyId },
    });
  }

  async update(id: string, dto: UpdateDesignationDto, companyId: string) {
    const existing = await this.prisma.designation.findFirst({
      where: { id, companyId },
    });
    if (!existing) throw new NotFoundException("Designation not found");

    if (dto.name) {
      const nameExists = await this.prisma.designation.findFirst({
        where: { name: dto.name, companyId, NOT: { id } },
      });
      if (nameExists) throw new ConflictException("Name already in use");
    }

    return this.prisma.designation.update({
      where: { id },
      data: { name: dto.name },
    });
  }

  async remove(id: string, companyId: string) {
    const existing = await this.prisma.designation.findFirst({
      where: { id, companyId },
      include: { users: { where: { isActive: true } } },
    });

    if (!existing) throw new NotFoundException("Designation not found");
    if (existing.users.length > 0) {
      throw new BadRequestException("Cannot delete designation with active employees");
    }

    return this.prisma.designation.delete({ where: { id } });
  }
}
