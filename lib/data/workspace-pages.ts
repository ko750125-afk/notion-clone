import "server-only"

import { createClient } from "@/lib/supabase/server"
import { mapDbPagesToTree, type DbBlock, type PageRow } from "@/lib/notion/map"
import type { NotionPage } from "@/lib/notion/types"

type PageRowSnake = {
  id: string
  user_id: string
  parent_id: string | null
  title: string
  icon: string
  sort_order: number
}

type BlockRowSnake = {
  id: string
  page_id: string
  sort_order: number
  type: string
  content: string
  checked: boolean | null
}

function toPageRow(page: PageRowSnake, blocksByPage: Map<string, DbBlock[]>): PageRow {
  return {
    id: page.id,
    userId: page.user_id,
    parentId: page.parent_id,
    title: page.title,
    icon: page.icon,
    sortOrder: page.sort_order,
    blocks: blocksByPage.get(page.id) ?? [],
  }
}

export async function fetchWorkspacePagesForUser(userId: string): Promise<NotionPage[]> {
  const supabase = await createClient()

  const { data: pagesRaw, error: pagesError } = await supabase
    .from("pages")
    .select("id, user_id, parent_id, title, icon, sort_order")
    .eq("user_id", userId)
    .order("sort_order", { ascending: true })

  if (pagesError) throw pagesError

  const pages = (pagesRaw ?? []) as PageRowSnake[]
  if (pages.length === 0) return []

  const pageIds = pages.map((p) => p.id)

  const { data: blocksRaw, error: blocksError } = await supabase
    .from("blocks")
    .select("id, page_id, sort_order, type, content, checked")
    .in("page_id", pageIds)
    .order("sort_order", { ascending: true })

  if (blocksError) throw blocksError

  const blocksByPage = new Map<string, DbBlock[]>()
  for (const b of (blocksRaw ?? []) as BlockRowSnake[]) {
    const row: DbBlock = {
      id: b.id,
      sortOrder: b.sort_order,
      type: b.type,
      content: b.content,
      checked: b.checked,
    }
    const list = blocksByPage.get(b.page_id) ?? []
    list.push(row)
    blocksByPage.set(b.page_id, list)
  }

  const rows: PageRow[] = pages.map((p) => toPageRow(p, blocksByPage))
  return mapDbPagesToTree(rows)
}
