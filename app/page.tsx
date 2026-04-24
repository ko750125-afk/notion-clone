import { redirect } from "next/navigation"
import { getAppUser } from "@/lib/auth/session"
import { fetchWorkspacePagesForUser } from "@/lib/data/workspace-pages"
import { WorkspaceShell } from "@/app/workspace-shell"

export const dynamic = "force-dynamic"

export default async function Home() {
  const user = await getAppUser()
  if (!user) redirect("/login")

  const initialPages = await fetchWorkspacePagesForUser(user.id)

  return <WorkspaceShell userEmail={user.email} initialPages={initialPages} />
}
