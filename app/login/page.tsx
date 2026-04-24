import Link from "next/link"
import { Suspense } from "react"
import { LoginForm } from "@/app/login/login-form"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#fbfbfa] px-4">
      <div className="w-full max-w-md rounded-lg border border-[#e8e8e6] bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-[#37352f]">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-[#37352f] text-sm font-medium text-white">
              N
            </span>
            <span className="font-semibold">Notion Clone</span>
          </Link>
          <h1 className="mt-4 text-xl font-semibold text-[#37352f]">Google로 로그인</h1>
        </div>
        <Suspense fallback={<p className="text-center text-sm text-muted-foreground">불러오는 중…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
