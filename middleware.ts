import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

function getHomeByRole(role?: string): string {
  switch (role) {
    case "USER":
      return "/user"
    case "PIC":
      return "/pic"
    case "LP":
      return "/lp"
    case "VENDOR":
      return "/vendor"
    case "SECURITY":
      return "/security"
    case "SHE":
      return "/she"
    default:
      return "/sign-in"
  }
}

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const role = req.auth?.user?.role
  const { pathname } = req.nextUrl

  // Daftar rute publik (boleh diakses tanpa login)
  const isPublicRoute =
    pathname.startsWith("/api/auth") ||
    pathname === "/sign-in" ||
    pathname === "/vendor-sign-in" ||
    pathname.startsWith("/induction") ||
    pathname.startsWith("/verify-certificate")

  // Jika belum login dan mencoba masuk ke halaman terproteksi, lempar ke halaman sign-in
  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL("/sign-in", req.nextUrl))
  }

  // Proteksi role-based agar tidak bisa lintas halaman role lain
  if (isLoggedIn && role) {
    const home = getHomeByRole(role)
    if (pathname.startsWith("/user") && role !== "USER") {
      return NextResponse.redirect(new URL(home, req.nextUrl))
    }
    if (pathname.startsWith("/pic") && role !== "PIC") {
      return NextResponse.redirect(new URL(home, req.nextUrl))
    }
    if (pathname.startsWith("/lp") && role !== "LP") {
      return NextResponse.redirect(new URL(home, req.nextUrl))
    }
    if (pathname.startsWith("/vendor") && pathname !== "/vendor-sign-in" && role !== "VENDOR") {
      return NextResponse.redirect(new URL(home, req.nextUrl))
    }
    if (pathname.startsWith("/she") && role !== "SHE") {
      return NextResponse.redirect(new URL(home, req.nextUrl))
    }
    if (pathname.startsWith("/security/monitoring")) {
      if (role !== "SECURITY" && role !== "SHE") {
        return NextResponse.redirect(new URL(home, req.nextUrl))
      }
    } else if (pathname.startsWith("/security") && role !== "SECURITY") {
      return NextResponse.redirect(new URL(home, req.nextUrl))
    }
  }

  return NextResponse.next()
})

// Tentukan rute mana saja yang akan diawasi oleh middleware
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|uploads|favicon.ico).*)"],
}
