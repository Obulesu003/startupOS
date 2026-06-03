import { IsString, IsOptional } from "class-validator";

export class CreateDesignationDto {
  @IsString()
  name: string;
}

export class UpdateDesignationDto {
  @IsString()
  @IsOptional()
  name?: string;
}
