import { createServerClient } from "@supabase/ssr"
import type { User } from "@supabase/supabase-js"
import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/env"

export type MiddlewareSupabaseResult = {
  user: User | null
  response: NextResponse
  /** false면 URL/키 미설정 — createServerClient 호출 안 함 */
  configured: boolean
}

/**
 * Edge 미들웨어에서 세션 쿠키를 갱신하고 현재 사용자를 반환합니다.
 */
export async function getMiddlewareSupabase(
  request: NextRequest,
): Promise<MiddlewareSupabaseResult> {
  const baseResponse = NextResponse.next({
    request,
  })

  if (!isSupabaseConfigured()) {
    return { user: null, response: baseResponse, configured: false }
  }

  const supabaseUrl = getSupabaseUrl()!
  const supabaseKey = getSupabaseAnonKey()!

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        )
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { user, response: supabaseResponse, configured: true }
}
