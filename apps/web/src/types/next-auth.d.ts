import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
    companyId: string;
    firstName: string;
    lastName: string;
    accessToken: string;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      image?: string | null;
      role: string;
      companyId: string;
      firstName: string;
      lastName: string;
      accessToken: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
    companyId?: string;
    firstName?: string;
    lastName?: string;
    accessToken?: string;
  }
}
