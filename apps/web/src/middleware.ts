import { auth } from "@/auth";
import { NextResponse, NextRequest } from "next/server";

const PUBLIC_ROUTES = ["/login", "/reset-password", "/accept-invitation"];
const ROLE_ROUTES: Record<string, string[]> = {
  "/dashboard": ["SUPER_ADMIN", "FOUNDER", "HR", "RECRUITER", "MANAGER", "EMPLOYEE", "FINANCE"],
  "/employees": ["SUPER_ADMIN", "FOUNDER", "HR", "MANAGER"],
  "/recruitment": ["SUPER_ADMIN", "FOUNDER", "HR", "RECRUITER"],
  "/crm": ["SUPER_ADMIN", "FOUNDER", "MANAGER"],
  "/projects": ["SUPER_ADMIN", "FOUNDER", "MANAGER"],
  "/investors": ["SUPER_ADMIN", "FOUNDER"],
  "/compliance": ["SUPER_ADMIN", "FOUNDER", "FINANCE"],
  "/documents": ["SUPER_ADMIN", "FOUNDER", "HR"],
  "/settings": ["SUPER_ADMIN", "FOUNDER"],
  "/attendance": ["SUPER_ADMIN", "FOUNDER", "HR", "RECRUITER", "MANAGER", "EMPLOYEE", "FINANCE"],
  "/departments": ["SUPER_ADMIN", "FOUNDER", "HR"],
  "/designations": ["SUPER_ADMIN", "FOUNDER", "HR"],
  "/leaves": ["SUPER_ADMIN", "FOUNDER", "HR", "RECRUITER", "MANAGER", "EMPLOYEE", "FINANCE"],
  "/assets": ["SUPER_ADMIN", "FOUNDER", "HR", "MANAGER"],
};

export default auth((req) => {
  const nextReq = req as unknown as NextRequest;
  const { nextUrl } = nextReq;
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role as string | undefined;

  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    nextUrl.pathname.startsWith(route)
  );

  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  if (isLoggedIn && nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Role-based access control
  if (isLoggedIn && userRole) {
    for (const [routePrefix, allowedRoles] of Object.entries(ROLE_ROUTES)) {
      if (
        nextUrl.pathname.startsWith(routePrefix) &&
        !allowedRoles.includes(userRole)
      ) {
        return NextResponse.redirect(new URL("/dashboard", nextUrl));
      }
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
