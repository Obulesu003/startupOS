import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { hash } from "bcryptjs";
import { CreateEmployeeDto, UpdateEmployeeDto, UpdateProfileDto } from "./dto";
import { UserRole } from "@prisma/client";

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  private selectEmployee = {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
    role: true,
    avatarUrl: true,
    isActive: true,
    phone: true,
    dateOfBirth: true,
    joiningDate: true,
    employeeId: true,
    address: true,
    city: true,
    state: true,
    country: true,
    zipCode: true,
    companyId: true,
    departmentId: true,
    designationId: true,
    managerId: true,
    createdAt: true,
    updatedAt: true,
    department: { select: { id: true, name: true } },
    designation: { select: { id: true, name: true } },
    manager: { select: { id: true, firstName: true, lastName: true, email: true } },
    reports: { select: { id: true, firstName: true, lastName: true, email: true } },
  };

  async findAll(
    companyId: string,
    filters: {
      search?: string;
      departmentId?: string;
      designationId?: string;
      role?: UserRole;
    }
  ) {
    const where: any = { companyId, isActive: true };

    if (filters.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: "insensitive" } },
        { lastName: { contains: filters.search, mode: "insensitive" } },
        { email: { contains: filters.search, mode: "insensitive" } },
        { employeeId: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.designationId) where.designationId = filters.designationId;
    if (filters.role) where.role = filters.role;

    return this.prisma.user.findMany({
      where,
      select: this.selectEmployee,
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });
  }

  async findById(id: string, companyId?: string) {
    const where: any = { id };
    if (companyId) where.companyId = companyId;

    const user = await this.prisma.user.findFirst({
      where,
      select: this.selectEmployee,
    });

    if (!user) throw new NotFoundException("Employee not found");
    return user;
  }

  async create(dto: CreateEmployeeDto, companyId: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email_companyId: { email: dto.email, companyId } },
    });

    if (existing) {
      throw new ConflictException("Email already exists in this company");
    }

    const passwordHash = await hash(dto.password || "changeme123", 12);

    return this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
        companyId,
        phone: dto.phone,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
        joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : undefined,
        employeeId: dto.employeeId,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        country: dto.country,
        zipCode: dto.zipCode,
        departmentId: dto.departmentId,
        designationId: dto.designationId,
        managerId: dto.managerId,
      },
      select: this.selectEmployee,
    });
  }

  async update(id: string, dto: UpdateEmployeeDto | UpdateProfileDto, companyId?: string) {
    const where: any = { id };
    if (companyId) where.companyId = companyId;

    const existing = await this.prisma.user.findFirst({ where });
    if (!existing) throw new NotFoundException("Employee not found");

    const data: any = { ...dto };
    if ("dateOfBirth" in dto && dto.dateOfBirth) data.dateOfBirth = new Date(dto.dateOfBirth);
    if ("joiningDate" in dto && dto.joiningDate) data.joiningDate = new Date(dto.joiningDate);

    return this.prisma.user.update({
      where: { id },
      data,
      select: this.selectEmployee,
    });
  }

  async deactivate(id: string, companyId: string) {
    const existing = await this.prisma.user.findFirst({
      where: { id, companyId },
    });
    if (!existing) throw new NotFoundException("Employee not found");

    return this.prisma.user.update({
      where: { id },
      data: { isActive: false },
      select: this.selectEmployee,
    });
  }

  async getHierarchy(companyId: string) {
    const employees = await this.prisma.user.findMany({
      where: { companyId, isActive: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        avatarUrl: true,
        role: true,
        managerId: true,
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
      },
      orderBy: [{ firstName: "asc" }],
    });

    const buildTree = (managerId: string | null): any[] => {
      return employees
        .filter((e) => e.managerId === managerId)
        .map((e) => ({
          ...e,
          reports: buildTree(e.id),
        }));
    };

    return buildTree(null);
  }
}
