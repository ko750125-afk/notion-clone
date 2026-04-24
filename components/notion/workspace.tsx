"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Sidebar } from "@/components/notion/sidebar"
import { Editor } from "@/components/notion/editor"
import { useIsMobile } from "@/hooks/use-mobile"
import type { NotionBlock, NotionPage } from "@/lib/notion/types"
import {
  createPageAction,
  saveBlocksAction,
  updatePageMetaAction,
} from "@/app/actions/notion"

function findPage(pages: NotionPage[], id: string): NotionPage | null {
  for (const page of pages) {
    if (page.id === id) return page
    if (page.children) {
      const found = findPage(page.children, id)
      if (found) return found
    }
  }
  return null
}

function updatePageTree(
  pages: NotionPage[],
  id: string,
  updates: Partial<NotionPage>,
): NotionPage[] {
  return pages.map((page) => {
    if (page.id === id) {
      return { ...page, ...updates }
    }
    if (page.children) {
      return { ...page, children: updatePageTree(page.children, id, updates) }
    }
    return page
  })
}

function firstPageId(pages: NotionPage[]): string | null {
  if (pages.length === 0) return null
  return pages[0]!.id
}

export function NotionWorkspace({
  userEmail,
  initialPages,
}: {
  userEmail: string
  initialPages: NotionPage[]
}) {
  const isMobile = useIsMobile()
  const [pages, setPages] = useState<NotionPage[]>(initialPages)
  const [selectedPageId, setSelectedPageId] = useState<string | null>(() =>
    firstPageId(initialPages),
  )
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  useEffect(() => {
    setPages(initialPages)
    setSelectedPageId((prev) => {
      if (prev && findPage(initialPages, prev)) return prev
      return firstPageId(initialPages)
    })
  }, [initialPages])

  useEffect(() => {
    setIsSidebarCollapsed(isMobile)
  }, [isMobile])

  const blocksDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const titleDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const flushBlocksTimeout = useCallback(() => {
    if (blocksDebounceRef.current) {
      clearTimeout(blocksDebounceRef.current)
      blocksDebounceRef.current = null
    }
  }, [])

  useEffect(() => () => flushBlocksTimeout(), [flushBlocksTimeout])

  const persistBlocks = useCallback((pageId: string, blocks: NotionBlock[]) => {
    if (blocksDebounceRef.current) clearTimeout(blocksDebounceRef.current)
    blocksDebounceRef.current = setTimeout(() => {
      void saveBlocksAction(pageId, blocks)
    }, 500)
  }, [])

  const persistTitle = useCallback((pageId: string, title: string) => {
    if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current)
    titleDebounceRef.current = setTimeout(() => {
      void updatePageMetaAction(pageId, { title })
    }, 400)
  }, [])

  const selectedPage = selectedPageId ? findPage(pages, selectedPageId) : null

  const handleAddPage = async () => {
    const res = await createPageAction(null)
    const newPage: NotionPage = {
      id: res.id,
      title: "",
      icon: "📄",
      blocks: [],
    }
    setPages((prev) => [...prev, newPage])
    setSelectedPageId(newPage.id)
  }

  const handleUpdateTitle = (title: string) => {
    if (!selectedPageId) return
    setPages((prev) => updatePageTree(prev, selectedPageId, { title }))
    persistTitle(selectedPageId, title)
  }

  const handleUpdateIcon = (icon: string) => {
    if (!selectedPageId) return
    setPages((prev) => updatePageTree(prev, selectedPageId, { icon }))
    void updatePageMetaAction(selectedPageId, { icon })
  }

  const handleUpdateBlocks = (blocks: NotionBlock[]) => {
    if (!selectedPageId) return
    setPages((prev) => updatePageTree(prev, selectedPageId, { blocks }))
    persistBlocks(selectedPageId, blocks)
  }

  return (
    <div className="flex h-screen min-w-0 bg-white">
      <Sidebar
        pages={pages}
        selectedPageId={selectedPageId}
        onSelectPage={setSelectedPageId}
        onAddPage={handleAddPage}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        userEmail={userEmail}
      />
      <div className="min-w-0 flex-1 flex flex-col">
        {selectedPage ? (
          <Editor
            pageTitle={selectedPage.title}
            pageIcon={selectedPage.icon}
            blocks={selectedPage.blocks}
            onUpdateTitle={handleUpdateTitle}
            onUpdateIcon={handleUpdateIcon}
            onUpdateBlocks={handleUpdateBlocks}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center text-[#91918e]">
            <p className="text-lg text-[#37352f]">페이지가 없습니다</p>
            <p className="text-sm">왼쪽에서 새 페이지를 만들어 시작하세요.</p>
          </div>
        )}
      </div>
    </div>
  )
}
