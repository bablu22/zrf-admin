import { jwtDecode } from "jwt-decode";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const publicRoutes = ["/"];

const roleBasedPrivateRoutes = {
  admin: [/^\/dashboard\/admin(\/.*)?$/],
  super_admin: [/^\/dashboard\/super_admin(\/.*)?$/],
} as const;

type Role = keyof typeof roleBasedPrivateRoutes;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Ensure this matches your cookie key
  const accessToken = request.cookies.get("token")?.value ?? null;

  // 1. No token: Check if public
  if (!accessToken) {
    if (publicRoutes.includes(pathname)) {
      return NextResponse.next();
    } else {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // 2. Decode Token
  let decodedData: any = null;
  try {
    decodedData = jwtDecode(accessToken);
  } catch (error) {
    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.delete("token");
    return response;
  }

  const role = decodedData?.role as Role;

  // 3. If visiting Login page while logged in -> Redirect to Generic Dashboard
  if (publicRoutes.includes(pathname)) {
    // CHANGE: Redirect to generic /dashboard regardless of role
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 4. Check access for Dashboard routes
  if (role && roleBasedPrivateRoutes[role]) {

    // FIX: Allow access to generic "/dashboard" for any authenticated user
    // This prevents the redirect loop and lets everyone see the main dashboard
    if (pathname === "/dashboard") {
      return NextResponse.next();
    }

    const allowedRoutes = roleBasedPrivateRoutes[role];
    const hasAccess = allowedRoutes.some((route) => route.test(pathname));

    if (hasAccess) {
      return NextResponse.next();
    }

    // FIX: If user tries to access wrong role (e.g. admin accessing /dashboard/super_admin)
    // Send them to the generic /dashboard page
    if (pathname.startsWith("/dashboard")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // 5. Fallback
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};