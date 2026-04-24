"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

export function LoginForm() {
  const searchParams = useSearchParams()
  const next = searchParams.get("next") ?? "/"
  const authError = searchParams.get("error")

  const missingPublicEnv = useMemo(() => {
    const u = process.env.NEXT_PUBLIC_SUPABASE_URL
    const k = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    return !u || !k
  }, [])

  const [error, setError] = useState<string | null>(() => {
    if (authError === "auth") return "로그인에 실패했습니다. 다시 시도해 주세요."
    if (authError === "config")
      return "Supabase 설정이 없습니다. Vercel에서는 두 변수 모두 환경에 Production이 포함돼 있는지 확인하세요(Preview만 체크돼 있으면 프로덕션 URL에서 비어 보입니다). 저장 후 Production을 다시 배포하세요. 로컬은 .env에 NEXT_PUBLIC_SUPABASE_URL·NEXT_PUBLIC_SUPABASE_ANON_KEY 를 넣으면 됩니다."
    return null
  })

  const configMessage =
    error ??
    (missingPublicEnv
      ? "Supabase 설정이 없습니다. Vercel이면 Production에도 같은 변수를 두고 재배포하세요. 로컬이면 .env에 NEXT_PUBLIC_SUPABASE_URL·NEXT_PUBLIC_SUPABASE_ANON_KEY 를 넣으세요."
      : null)
  const [pending, setPending] = useState(false)

  async function signInWithGoogle() {
    setError(null)
    setPending(true)
    const supabase = createClient()
    const origin = window.location.origin
    const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(next)}`
    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    })
    if (oauthError) {
      setError(oauthError.message)
      setPending(false)
      return
    }
    if (data.url) {
      window.location.assign(data.url)
      return
    }
    setPending(false)
  }

  return (
    <div className="space-y-4 w-full max-w-sm">
      {configMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {configMessage}
        </p>
      ) : null}
      <Button
        type="button"
        className="w-full"
        disabled={pending || authError === "config" || missingPublicEnv}
        onClick={() => void signInWithGoogle()}
      >
        {pending ? "이동 중…" : "Google로 계속하기"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">Google 계정으로만 로그인할 수 있습니다.</p>
    </div>
  )
}
