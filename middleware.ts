import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

const protectedRoutes = [
  "/api/links",
  "/api/collections",
  "/api/preview",
  "/api/import",
  "/api/export",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  console.log(`[Middleware] Path: ${pathname}`);

  try {
    const isProtectedRoute = protectedRoutes.some((route) =>
      pathname.startsWith(route)
    );

    if (!isProtectedRoute) {
      console.log("[Middleware] Public route. Forwarding...");
      return NextResponse.next();
    }

    console.log("[Middleware] Protected route. Authenticating...");
    const token =
      request.cookies.get("auth-token")?.value ||
      request.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      console.error("[Middleware] FAILED: Token not found.");
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    console.log("[Middleware] SUCCESS: Token found.");
    const payload = await verifyToken(token);
    console.log("[Middleware] Decoded payload:", payload);

    if (!payload || !payload.adminId || !payload.username) {
      console.error("[Middleware] FAILED: Payload invalid or missing fields.");
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }
    console.log("[Middleware] SUCCESS: Payload is valid.");

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-admin-id", payload.adminId);
    requestHeaders.set("x-admin-username", payload.username);
    console.log("[Middleware] SUCCESS: Headers set.");

    console.log("[Middleware] Forwarding request to API route...");
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    console.error("[Middleware] CRITICAL ERROR:", error);
    return NextResponse.json(
      { error: "Internal Server Error in Middleware" },
      { status: 500 }
    );
  }
}

export const config = {
  matcher: ["/api/:path*"],
};