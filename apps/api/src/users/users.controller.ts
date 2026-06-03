import { Controller, Get } from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UserRole } from "@prisma/client";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  async getProfile(@CurrentUser("id") userId: string) {
    return this.usersService.findById(userId);
  }

  @Get()
  @Roles(UserRole.FOUNDER, UserRole.HR, UserRole.SUPER_ADMIN)
  async getCompanyUsers(@CurrentUser("companyId") companyId: string) {
    return this.usersService.findByCompany(companyId);
  }
}
