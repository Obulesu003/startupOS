import { IsString, IsOptional, IsEnum, IsDateString } from "class-validator";
import { AttendanceStatus } from "@prisma/client";

export class CorrectAttendanceDto {
  @IsDateString()
  @IsOptional()
  clockIn?: string;

  @IsDateString()
  @IsOptional()
  clockOut?: string;

  @IsEnum(AttendanceStatus)
  @IsOptional()
  status?: AttendanceStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}
