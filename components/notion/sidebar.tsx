"use client"

import { useState } from "react"
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Search,
  Settings,
  Clock,
  Star,
  FileText,
  Trash2,
  MoreHorizontal,
  Home,
  Inbox,
  Users,
  ChevronsLeft,
  PanelLeft,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { logoutAction } from "@/app/actions/auth"

interface Page {
  id: string
  title: string
  icon: string
  children?: Page[]
}

interface SidebarProps {
  pages: Page[]
  selectedPageId: string | null
  onSelectPage: (id: string) => void
  onAddPage: () => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  userEmail?: string
}

export function Sidebar({
  pages,
  selectedPageId,
  onSelectPage,
  onAddPage,
  isCollapsed,
  onToggleCollapse,
  userEmail,
}: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  if (isCollapsed) {
    return (
      <div className="w-12 h-screen bg-[#fbfbfa] border-r border-[#e8e8e6] flex flex-col items-center py-3 transition-all duration-200">
        <button
          onClick={onToggleCollapse}
          className="p-2 rounded-md hover:bg-[#ebebea] text-[#91918e] hover:text-[#37352f] transition-colors"
        >
          <PanelLeft className="w-4 h-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="w-60 h-screen bg-[#fbfbfa] border-r border-[#e8e8e6] flex flex-col select-none transition-all duration-200">
      {/* Workspace Header */}
      <div className="flex items-center justify-between px-3 py-2 hover:bg-[#ebebea] cursor-pointer group">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[#37352f] text-white flex items-center justify-center text-xs font-medium">
            N
          </div>
          <span className="text-sm font-medium text-[#37352f]">내 워크스페이스</span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onToggleCollapse}
            className="p-1 rounded hover:bg-[#ddddd9] text-[#91918e] hover:text-[#37352f]"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-2 py-1">
        <button className="w-full flex items-center gap-2 px-2 py-1 text-sm text-[#91918e] hover:bg-[#ebebea] rounded-md transition-colors">
          <Search className="w-4 h-4" />
          <span>검색</span>
        </button>
        <button className="w-full flex items-center gap-2 px-2 py-1 text-sm text-[#91918e] hover:bg-[#ebebea] rounded-md transition-colors">
          <Home className="w-4 h-4" />
          <span>홈</span>
        </button>
        <button className="w-full flex items-center gap-2 px-2 py-1 text-sm text-[#91918e] hover:bg-[#ebebea] rounded-md transition-colors">
          <Inbox className="w-4 h-4" />
          <span>받은 편지함</span>
        </button>
        <button className="w-full flex items-center gap-2 px-2 py-1 text-sm text-[#91918e] hover:bg-[#ebebea] rounded-md transition-colors">
          <Settings className="w-4 h-4" />
          <span>설정</span>
        </button>
      </div>

      {/* Favorites */}
      <div className="px-2 py-1 mt-2">
        <div className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#91918e]">
          <Star className="w-3 h-3" />
          <span>즐겨찾기</span>
        </div>
      </div>

      {/* Private Pages */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        <div className="flex items-center justify-between px-2 py-1">
          <span className="text-xs font-medium text-[#91918e]">개인 페이지</span>
          <button
            onClick={onAddPage}
            className="p-1 rounded hover:bg-[#ebebea] text-[#91918e] hover:text-[#37352f] opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        {/* Page List */}
        <div className="space-y-0.5">
          {pages.map((page) => (
            <PageItem
              key={page.id}
              page={page}
              depth={0}
              selectedPageId={selectedPageId}
              expandedItems={expandedItems}
              hoveredItem={hoveredItem}
              onSelect={onSelectPage}
              onToggleExpand={toggleExpand}
              onHover={setHoveredItem}
              onAddPage={onAddPage}
            />
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="px-2 py-2 border-t border-[#e8e8e6] space-y-1">
        <button
          onClick={onAddPage}
          className="w-full flex items-center gap-2 px-2 py-1 text-sm text-[#91918e] hover:bg-[#ebebea] rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>새 페이지</span>
        </button>
        <button
          type="button"
          className="w-full flex items-center gap-2 px-2 py-1 text-sm text-[#91918e] hover:bg-[#ebebea] rounded-md transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>휴지통</span>
        </button>
        {userEmail ? (
          <div className="pt-2 border-t border-[#e8e8e6] space-y-2">
            <p className="px-2 text-xs text-[#91918e] truncate" title={userEmail}>
              {userEmail}
            </p>
            <form action={logoutAction}>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-2 py-1.5 text-sm font-medium text-[#37352f] bg-[#ebebea] hover:bg-[#e0dfdd] rounded-md transition-colors"
              >
                로그아웃
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  )
}

interface PageItemProps {
  page: Page
  depth: number
  selectedPageId: string | null
  expandedItems: string[]
  hoveredItem: string | null
  onSelect: (id: string) => void
  onToggleExpand: (id: string) => void
  onHover: (id: string | null) => void
  onAddPage: () => void
}

function PageItem({
  page,
  depth,
  selectedPageId,
  expandedItems,
  hoveredItem,
  onSelect,
  onToggleExpand,
  onHover,
  onAddPage,
}: PageItemProps) {
  const isExpanded = expandedItems.includes(page.id)
  const isSelected = selectedPageId === page.id
  const isHovered = hoveredItem === page.id
  const hasChildren = page.children && page.children.length > 0

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-1 px-1 py-0.5 rounded-md cursor-pointer group transition-colors",
          isSelected ? "bg-[#ebebea]" : "hover:bg-[#ebebea]"
        )}
        style={{ paddingLeft: `${8 + depth * 12}px` }}
        onClick={() => onSelect(page.id)}
        onMouseEnter={() => onHover(page.id)}
        onMouseLeave={() => onHover(null)}
      >
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleExpand(page.id)
          }}
          className={cn(
            "p-0.5 rounded hover:bg-[#ddddd9] text-[#91918e]",
            !hasChildren && "invisible"
          )}
        >
          {isExpanded ? (
            <ChevronDown className="w-3 h-3" />
          ) : (
            <ChevronRight className="w-3 h-3" />
          )}
        </button>

        <span className="text-base">{page.icon}</span>
        <span className="flex-1 text-sm text-[#37352f] truncate">{page.title}</span>

        {isHovered && (
          <div className="flex items-center gap-0.5">
            <button
              onClick={(e) => {
                e.stopPropagation()
              }}
              className="p-1 rounded hover:bg-[#ddddd9] text-[#91918e]"
            >
              <MoreHorizontal className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAddPage()
              }}
              className="p-1 rounded hover:bg-[#ddddd9] text-[#91918e]"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {isExpanded && hasChildren && (
        <div>
          {page.children!.map((child) => (
            <PageItem
              key={child.id}
              page={child}
              depth={depth + 1}
              selectedPageId={selectedPageId}
              expandedItems={expandedItems}
              hoveredItem={hoveredItem}
              onSelect={onSelect}
              onToggleExpand={onToggleExpand}
              onHover={onHover}
              onAddPage={onAddPage}
            />
          ))}
        </div>
      )}
    </div>
  )
}
