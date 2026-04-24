import { NextResponse, type NextRequest } from "next/server"
import { getMiddlewareSupabase } from "@/lib/supabase/middleware"

export async function middleware(request: NextRequest) {
  const { user, response, configured } = await getMiddlewareSupabase(request)

  const pathname = request.nextUrl.pathname

  if (pathname.startsWith("/_next") || pathname.startsWith("/__nextjs")) {
    return response
  }

  if (!configured) {
    if (pathname === "/login" || pathname.startsWith("/auth")) {
      return response
    }
    const url = new URL("/login", request.url)
    url.searchParams.set("error", "config")
    if (pathname !== "/") url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

  if (user && pathname === "/login") {
    const redirectRes = NextResponse.redirect(new URL("/", request.url))
    response.cookies.getAll().forEach((c) => {
      redirectRes.cookies.set(c.name, c.value)
    })
    return redirectRes
  }

  const isPublic =
    pathname.startsWith("/login") || pathname.startsWith("/auth")

  if (!user && !isPublic) {
    const url = new URL("/login", request.url)
    url.searchParams.set("next", pathname)
    const redirectRes = NextResponse.redirect(url)
    response.cookies.getAll().forEach((c) => {
      redirectRes.cookies.set(c.name, c.value, c)
    })
    return redirectRes
  }

  return response
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon\\.svg|icon-light-32x32\\.png|icon-dark-32x32\\.png|apple-icon\\.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
