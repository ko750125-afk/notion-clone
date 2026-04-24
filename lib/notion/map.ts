import type { BlockType, NotionBlock, NotionPage } from "@/lib/notion/types"

export type DbBlock = {
  id: string
  sortOrder: number
  type: string
  content: string
  checked: boolean | null
}

export type DbPage = {
  id: string
  userId: string
  parentId: string | null
  title: string
  icon: string
  sortOrder: number
}

export type PageRow = DbPage & { blocks: DbBlock[] }

export type BlockWriteRow = {
  id: string
  sortOrder: number
  type: string
  content: string
  checked: boolean | null
}

const BLOCK_TYPES: BlockType[] = [
  "text",
  "heading1",
  "heading2",
  "heading3",
  "bullet",
  "numbered",
  "todo",
  "quote",
  "code",
  "divider",
]

function normalizeBlockType(type: string): BlockType {
  return BLOCK_TYPES.includes(type as BlockType) ? (type as BlockType) : "text"
}

export function mapDbBlockToNotion(b: DbBlock): NotionBlock {
  return {
    id: b.id,
    type: normalizeBlockType(b.type),
    content: b.content,
    checked: b.checked ?? undefined,
  }
}

/**
 * DB에서 가져온 평면 페이지 목록을 사이드바/에디터용 트리로 변환합니다.
 */
export function mapDbPagesToTree(pages: PageRow[]): NotionPage[] {
  const byParent = new Map<string | null, PageRow[]>()

  const sortedPages = [...pages].sort((a, b) => a.sortOrder - b.sortOrder)

  for (const p of sortedPages) {
    const key = p.parentId
    if (!byParent.has(key)) byParent.set(key, [])
    byParent.get(key)!.push(p)
  }

  function build(parentId: string | null): NotionPage[] {
    const rows = byParent.get(parentId) ?? []
    return rows.map((row) => {
      const children = build(row.id)
      const blocks = [...row.blocks]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(mapDbBlockToNotion)
      const node: NotionPage = {
        id: row.id,
        title: row.title,
        icon: row.icon,
        blocks,
      }
      if (children.length > 0) node.children = children
      return node
    })
  }

  return build(null)
}

export function notionBlockToDbInput(blocks: NotionBlock[]): BlockWriteRow[] {
  return blocks.map((b, i) => ({
    id: b.id,
    sortOrder: i,
    type: b.type,
    content: b.content,
    checked: b.checked ?? null,
  }))
}
