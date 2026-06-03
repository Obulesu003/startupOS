import { Controller, Post, Body, Get, Param } from "@nestjs/common";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { CompaniesService } from "./companies.service";
import { CreateCompanyDto } from "./dto";

@Controller("companies")
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  async create(@Body() dto: CreateCompanyDto) {
    return this.companiesService.create(dto);
  }

  @Get(":id")
  async findOne(@Param("id") id: string) {
    return this.companiesService.findById(id);
  }
}
