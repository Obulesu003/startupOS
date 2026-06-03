export interface Company {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  domain?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCompanyInput {
  name: string;
  slug: string;
  domain?: string;
}
