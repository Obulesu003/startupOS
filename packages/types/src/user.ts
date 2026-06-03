import type { UserRole } from "./enums";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  companyId: string;
  departmentId?: string;
  designationId?: string;
  managerId?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  departmentId?: string;
  designationId?: string;
  managerId?: string;
}

export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  departmentId?: string;
  designationId?: string;
  managerId?: string;
  isActive?: boolean;
}
