import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export type AppUser = {
  id: string
  email: string
  name?: string | null
}

export async function getAppUser(): Promise<AppUser | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.id) return null

  const meta = user.user_metadata as Record<string, string | undefined> | undefined
  const name =
    (meta?.full_name as string | undefined) ??
    (meta?.name as string | undefined) ??
    user.user_metadata?.name ??
    null

  return {
    id: user.id,
    email: user.email ?? "",
    name,
  }
}

export async function requireAppUser(): Promise<AppUser> {
  const user = await getAppUser()
  if (!user) redirect("/login")
  return user
}
