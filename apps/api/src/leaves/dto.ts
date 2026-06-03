import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsDateString,
} from "class-validator";

export class CreateLeaveTypeDto {
  @IsString()
  name: string;

  @IsNumber()
  daysAllowed: number;

  @IsBoolean()
  @IsOptional()
  carryForward?: boolean;
}

export class ApplyLeaveDto {
  @IsString()
  leaveTypeId: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsString()
  @IsOptional()
  reason?: string;
}

export class ApproveLeaveDto {
  @IsString()
  @IsOptional()
  reason?: string;
}

export class UpdateLeaveBalanceDto {
  @IsString()
  userId: string;

  @IsString()
  leaveTypeId: string;

  @IsNumber()
  totalDays: number;

  @IsNumber()
  @IsOptional()
  year?: number;
}
