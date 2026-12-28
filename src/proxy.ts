import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { isDatabaseConfigured } from "@/db";

export function proxy(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.redirect(new URL("/setup", request.url));
  }

  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/applications/:path*",
    "/schedules/:path*",
    "/documents/:path*",
    "/settings/:path*",
  ],
};
