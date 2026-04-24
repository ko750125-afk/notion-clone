"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { requireAppUser } from "@/lib/auth/session"
import { notionBlockToDbInput } from "@/lib/notion/map"
import type { NotionBlock } from "@/lib/notion/types"

async function requireUserId() {
  const user = await requireAppUser()
  return user.id
}

export async function createPageAction(parentId: string | null) {
  const userId = await requireUserId()
  const supabase = await createClient()

  let siblingQuery = supabase
    .from("pages")
    .select("sort_order")
    .eq("user_id", userId)
    .order("sort_order", { ascending: false })
    .limit(1)

  siblingQuery =
    parentId === null
      ? siblingQuery.is("parent_id", null)
      : siblingQuery.eq("parent_id", parentId)

  const { data: siblings, error: sibErr } = await siblingQuery
  if (sibErr) return { error: sibErr.message }

  const nextOrder = ((siblings?.[0] as { sort_order: number } | undefined)?.sort_order ?? -1) + 1

  const { data: page, error } = await supabase
    .from("pages")
    .insert({
      user_id: userId,
      parent_id: parentId,
      title: "",
      icon: "📄",
      sort_order: nextOrder,
    })
    .select("id")
    .single()

  if (error) return { error: error.message }
  if (!page?.id) return { error: "페이지를 만들 수 없습니다." }

  revalidatePath("/")
  return { id: page.id as string }
}

export async function updatePageMetaAction(
  pageId: string,
  data: { title?: string; icon?: string; parentId?: string | null },
) {
  const userId = await requireUserId()
  const supabase = await createClient()

  const { data: existing, error: findErr } = await supabase
    .from("pages")
    .select("id")
    .eq("id", pageId)
    .eq("user_id", userId)
    .maybeSingle()

  if (findErr) return { error: findErr.message }
  if (!existing) return { error: "페이지를 찾을 수 없습니다." }

  const patch: Record<string, unknown> = {}
  if (data.title !== undefined) patch.title = data.title
  if (data.icon !== undefined) patch.icon = data.icon
  if (data.parentId !== undefined) patch.parent_id = data.parentId

  const { error } = await supabase.from("pages").update(patch).eq("id", pageId)
  if (error) return { error: error.message }

  revalidatePath("/")
  return { ok: true as const }
}

export async function deletePageAction(pageId: string) {
  const userId = await requireUserId()
  const supabase = await createClient()

  const { data: existing, error: findErr } = await supabase
    .from("pages")
    .select("id")
    .eq("id", pageId)
    .eq("user_id", userId)
    .maybeSingle()

  if (findErr) return { error: findErr.message }
  if (!existing) return { error: "페이지를 찾을 수 없습니다." }

  const { error } = await supabase.from("pages").delete().eq("id", pageId)
  if (error) return { error: error.message }

  revalidatePath("/")
  return { ok: true as const }
}

export async function saveBlocksAction(pageId: string, blocks: NotionBlock[]) {
  const userId = await requireUserId()
  const supabase = await createClient()

  const { data: page, error: findErr } = await supabase
    .from("pages")
    .select("id")
    .eq("id", pageId)
    .eq("user_id", userId)
    .maybeSingle()

  if (findErr) return { error: findErr.message }
  if (!page) return { error: "페이지를 찾을 수 없습니다." }

  const { error: delErr } = await supabase.from("blocks").delete().eq("page_id", pageId)
  if (delErr) return { error: delErr.message }

  const rows = notionBlockToDbInput(blocks)
  if (rows.length === 0) {
    revalidatePath("/")
    return { ok: true as const }
  }

  const insertPayload = rows.map((r) => ({
    id: r.id,
    page_id: pageId,
    sort_order: r.sortOrder,
    type: r.type,
    content: r.content,
    checked: r.checked,
  }))

  const { error: insErr } = await supabase.from("blocks").insert(insertPayload)
  if (insErr) return { error: insErr.message }

  revalidatePath("/")
  return { ok: true as const }
}
