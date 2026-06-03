import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AssetStatus } from "@prisma/client";
import { CreateAssetDto, UpdateAssetDto, AssignAssetDto, ReturnAssetDto } from "./dto";

@Injectable()
export class AssetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    companyId: string,
    filters: { status?: string; type?: string; search?: string }
  ) {
    const where: any = { companyId };

    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { serialNumber: { contains: filters.search, mode: "insensitive" } },
        { model: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    return this.prisma.asset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        assignments: {
          where: { returnedAt: null },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async getAssetTypes(companyId: string) {
    const assets = await this.prisma.asset.findMany({
      where: { companyId },
      select: { type: true },
      distinct: ["type"],
    });
    return assets.map((a) => a.type);
  }

  async findById(id: string, companyId: string) {
    const asset = await this.prisma.asset.findFirst({
      where: { id, companyId },
      include: {
        assignments: {
          orderBy: { assignedAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!asset) throw new NotFoundException("Asset not found");
    return asset;
  }

  async create(dto: CreateAssetDto, companyId: string) {
    return this.prisma.asset.create({
      data: {
        name: dto.name,
        type: dto.type,
        serialNumber: dto.serialNumber,
        model: dto.model,
        purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : undefined,
        warrantyExpiry: dto.warrantyExpiry ? new Date(dto.warrantyExpiry) : undefined,
        companyId,
      },
    });
  }

  async update(id: string, dto: UpdateAssetDto, companyId: string) {
    const asset = await this.prisma.asset.findFirst({
      where: { id, companyId },
    });
    if (!asset) throw new NotFoundException("Asset not found");

    const data: any = { ...dto };
    if (dto.purchaseDate) data.purchaseDate = new Date(dto.purchaseDate);
    if (dto.warrantyExpiry) data.warrantyExpiry = new Date(dto.warrantyExpiry);

    return this.prisma.asset.update({
      where: { id },
      data,
    });
  }

  async remove(id: string, companyId: string) {
    const asset = await this.prisma.asset.findFirst({
      where: { id, companyId },
      include: { assignments: { where: { returnedAt: null } } },
    });

    if (!asset) throw new NotFoundException("Asset not found");
    if (asset.assignments.length > 0) {
      throw new BadRequestException("Cannot delete asset that is currently assigned");
    }

    return this.prisma.asset.delete({ where: { id } });
  }

  async assign(assetId: string, dto: AssignAssetDto) {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) throw new NotFoundException("Asset not found");
    if (asset.status !== AssetStatus.AVAILABLE) {
      throw new BadRequestException("Asset is not available for assignment");
    }

    await this.prisma.$transaction([
      this.prisma.assetAssignment.create({
        data: {
          assetId,
          userId: dto.userId,
          notes: dto.notes,
        },
      }),
      this.prisma.asset.update({
        where: { id: assetId },
        data: { status: AssetStatus.ASSIGNED },
      }),
    ]);

    return this.prisma.asset.findUnique({
      where: { id: assetId },
      include: {
        assignments: {
          where: { returnedAt: null },
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });
  }

  async returnAsset(assetId: string, dto: ReturnAssetDto) {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) throw new NotFoundException("Asset not found");

    const activeAssignment = await this.prisma.assetAssignment.findFirst({
      where: { assetId, returnedAt: null },
      orderBy: { assignedAt: "desc" },
    });

    if (!activeAssignment) {
      throw new BadRequestException("Asset is not currently assigned");
    }

    await this.prisma.$transaction([
      this.prisma.assetAssignment.update({
        where: { id: activeAssignment.id },
        data: {
          returnedAt: new Date(),
          condition: dto.condition,
          notes: dto.notes || activeAssignment.notes,
        },
      }),
      this.prisma.asset.update({
        where: { id: assetId },
        data: {
          status: dto.condition === "Damaged" || dto.condition === "Lost"
            ? AssetStatus[dto.condition.toUpperCase() as keyof typeof AssetStatus] || AssetStatus.AVAILABLE
            : AssetStatus.AVAILABLE,
        },
      }),
    ]);

    return this.prisma.asset.findUnique({
      where: { id: assetId },
      include: {
        assignments: {
          orderBy: { assignedAt: "desc" },
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });
  }

  async getUserAssets(userId: string) {
    return this.prisma.assetAssignment.findMany({
      where: { userId },
      orderBy: { assignedAt: "desc" },
      include: {
        asset: true,
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async getAssetHistory(assetId: string) {
    return this.prisma.assetAssignment.findMany({
      where: { assetId },
      orderBy: { assignedAt: "desc" },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }
}
