/**
 * Supabase URL/anon key.
 * Prefer NEXT_PUBLIC_* (미들웨어·브라우저 번들에서 사용).
 * 서버 전용 이름(SUPABASE_*)은 로컬 .env 에서만 보조로 읽습니다.
 */
function trimEnv(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  const t = value.trim()
  return t.length === 0 ? undefined : t
}

export function getSupabaseUrl(): string | undefined {
  return trimEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) ?? trimEnv(process.env.SUPABASE_URL)
}

export function getSupabaseAnonKey(): string | undefined {
  return (
    trimEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ?? trimEnv(process.env.SUPABASE_ANON_KEY)
  )
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey())
}
