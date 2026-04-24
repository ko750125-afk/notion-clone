"use client"

import dynamic from "next/dynamic"
import type { NotionPage } from "@/lib/notion/types"

const NotionWorkspace = dynamic(
  () =>
    import("@/components/notion/workspace").then((mod) => mod.NotionWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center bg-white text-sm text-[#91918e]">
        워크스페이스를 불러오는 중...
      </div>
    ),
  },
)

export function WorkspaceShell({
  userEmail,
  initialPages,
}: {
  userEmail: string
  initialPages: NotionPage[]
}) {
  return <NotionWorkspace userEmail={userEmail} initialPages={initialPages} />
}
