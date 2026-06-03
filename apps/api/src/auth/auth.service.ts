import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import { hash, compare } from "bcryptjs";
import { randomBytes } from "crypto";
import { LoginDto, RegisterDto, InviteUserDto, AcceptInvitationDto } from "./dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mail: MailService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email_companyId: { email: dto.email, companyId: dto.companyId } },
    });
    if (existing) {
      throw new ConflictException("Email already registered for this company");
    }

    const passwordHash = await hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
        companyId: dto.companyId,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        companyId: true,
        createdAt: true,
      },
    });

    const token = this.jwt.sign({ sub: user.id, role: user.role });
    return { user, token };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: { email: dto.email, isActive: true },
    });
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const valid = await compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const token = this.jwt.sign({ sub: user.id, role: user.role });
    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        companyId: user.companyId,
      },
      token,
    };
  }

  async requestPasswordReset(email: string) {
    const user = await this.prisma.user.findFirst({
      where: { email, isActive: true },
    });

    if (!user) {
      // Don't reveal if email exists
      return { message: "If an account exists, a reset email has been sent" };
    }

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: token,
        passwordResetExpires: expiresAt,
      },
    });

    const origin = process.env.FRONTEND_URL || "http://localhost:3000";
    await this.mail.sendPasswordReset(email, token, origin);

    return { message: "If an account exists, a reset email has been sent" };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { passwordResetToken: token },
    });

    if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
      throw new BadRequestException("Invalid or expired token");
    }

    const passwordHash = await hash(newPassword, 12);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });

    return { message: "Password reset successfully" };
  }

  async inviteUser(dto: InviteUserDto) {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // TODO: Get companyId and inviter info from authenticated user context
    // For now, use a default or require it in DTO
    const companyId = (dto as any).companyId || "default";
    const invitedBy = (dto as any).invitedBy || "system";
    const companyName = (dto as any).companyName || "Your Company";
    const invitedByName = (dto as any).invitedByName || "Someone";

    await this.prisma.invitation.create({
      data: {
        email: dto.email,
        role: dto.role,
        token,
        expiresAt,
        companyId,
        invitedBy,
      },
    });

    const origin = process.env.FRONTEND_URL || "http://localhost:3000";
    await this.mail.sendInvitation(dto.email, token, origin, companyName, invitedByName);

    return { message: "Invitation sent", token };
  }

  async verifyInvitation(token: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { token },
      include: { company: true },
    });

    if (!invitation || invitation.expiresAt < new Date() || invitation.acceptedAt) {
      throw new BadRequestException("Invalid or expired invitation");
    }

    return {
      email: invitation.email,
      role: invitation.role,
      companyName: invitation.company.name,
    };
  }

  async acceptInvitation(dto: AcceptInvitationDto) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { token: dto.token },
    });

    if (!invitation || invitation.expiresAt < new Date() || invitation.acceptedAt) {
      throw new BadRequestException("Invalid or expired invitation");
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email_companyId: { email: invitation.email, companyId: invitation.companyId } },
    });

    if (existingUser) {
      throw new ConflictException("User already exists");
    }

    const passwordHash = await hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: invitation.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: invitation.role,
        companyId: invitation.companyId,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        companyId: true,
      },
    });

    await this.prisma.invitation.update({
      where: { id: invitation.id },
      data: { acceptedAt: new Date() },
    });

    const token = this.jwt.sign({ sub: user.id, role: user.role });
    return { user, token };
  }
}
