"use client"

import { useState, useRef, useEffect, KeyboardEvent } from "react"
import {
  MessageSquare,
  Clock,
  Star,
  MoreHorizontal,
  Smile,
  ImageIcon,
  Link2,
  Type,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  Table,
  Columns,
  AtSign,
  Calendar,
  Hash,
  ArrowUpRight,
  GripVertical,
  Plus,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { NotionBlock } from "@/lib/notion/types"

interface EditorProps {
  pageTitle: string
  pageIcon: string
  pageCover?: string
  blocks: NotionBlock[]
  onUpdateTitle: (title: string) => void
  onUpdateIcon: (icon: string) => void
  onUpdateBlocks: (blocks: NotionBlock[]) => void
}

export function Editor({
  pageTitle,
  pageIcon,
  pageCover,
  blocks,
  onUpdateTitle,
  onUpdateIcon,
  onUpdateBlocks,
}: EditorProps) {
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null)
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null)
  const [showSlashMenu, setShowSlashMenu] = useState(false)
  const [slashMenuPosition, setSlashMenuPosition] = useState({ top: 0, left: 0 })
  const contentRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})

  const emojis = ["📄", "📝", "📋", "📌", "📍", "🎯", "💡", "✨", "🚀", "💼", "📊", "📈", "🗂️", "📁", "🔖", "🏷️", "⭐", "❤️", "🔥", "✅"]

  const handleBlockChange = (id: string, content: string) => {
    const newBlocks = blocks.map((block) =>
      block.id === id ? { ...block, content } : block
    )
    onUpdateBlocks(newBlocks)
  }

  const handleBlockKeyDown = (e: KeyboardEvent<HTMLDivElement>, block: NotionBlock, index: number) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      const newBlock: NotionBlock = {
        id: `block-${Date.now()}`,
        type: "text",
        content: "",
      }
      const newBlocks = [...blocks]
      newBlocks.splice(index + 1, 0, newBlock)
      onUpdateBlocks(newBlocks)
      
      setTimeout(() => {
        contentRefs.current[newBlock.id]?.focus()
      }, 0)
    }

    if (e.key === "Backspace" && block.content === "" && blocks.length > 1) {
      e.preventDefault()
      const newBlocks = blocks.filter((b) => b.id !== block.id)
      onUpdateBlocks(newBlocks)
      
      if (index > 0) {
        setTimeout(() => {
          contentRefs.current[blocks[index - 1].id]?.focus()
        }, 0)
      }
    }

    if (e.key === "/" && block.content === "") {
      setShowSlashMenu(true)
      const rect = contentRefs.current[block.id]?.getBoundingClientRect()
      if (rect) {
        setSlashMenuPosition({ top: rect.bottom + 4, left: rect.left })
      }
    }
  }

  const toggleTodo = (id: string) => {
    const newBlocks = blocks.map((block) =>
      block.id === id ? { ...block, checked: !block.checked } : block
    )
    onUpdateBlocks(newBlocks)
  }

  const addNewBlock = () => {
    const newBlock: NotionBlock = {
      id: `block-${Date.now()}`,
      type: "text",
      content: "",
    }
    onUpdateBlocks([...blocks, newBlock])
    setTimeout(() => {
      contentRefs.current[newBlock.id]?.focus()
    }, 0)
  }

  return (
    <div className="min-w-0 flex-1 h-screen overflow-y-auto bg-white">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-2 bg-white/80 backdrop-blur-sm border-b border-transparent hover:border-[#e8e8e6] transition-colors">
        <div className="min-w-0 flex items-center gap-2 text-sm text-[#91918e]">
          <span className="text-base">{pageIcon}</span>
          <span className="truncate text-[#37352f]">{pageTitle || "제목 없음"}</span>
        </div>
        <div className="ml-3 flex shrink-0 items-center gap-1">
          <button className="p-1.5 rounded hover:bg-[#ebebea] text-[#91918e] hover:text-[#37352f]">
            <MessageSquare className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded hover:bg-[#ebebea] text-[#91918e] hover:text-[#37352f]">
            <Clock className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded hover:bg-[#ebebea] text-[#91918e] hover:text-[#37352f]">
            <Star className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded hover:bg-[#ebebea] text-[#91918e] hover:text-[#37352f]">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cover Image */}
      {pageCover && (
        <div className="h-48 w-full bg-gradient-to-r from-[#fef3c7] to-[#fde68a] relative group">
          <button className="absolute bottom-3 right-3 px-3 py-1.5 text-sm text-[#37352f] bg-white/80 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white">
            커버 변경
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-8 md:px-12 md:py-12 lg:px-24">
        {/* Icon & Title */}
        <div className="mb-4">
          {/* Icon */}
          <div className="relative inline-block mb-2">
            <button
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="text-6xl hover:bg-[#ebebea] rounded-lg p-1 transition-colors"
            >
              {pageIcon}
            </button>
            {showIconPicker && (
              <div className="absolute top-full left-0 mt-1 p-2 bg-white rounded-lg shadow-lg border border-[#e8e8e6] grid grid-cols-5 gap-1 z-20">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      onUpdateIcon(emoji)
                      setShowIconPicker(false)
                    }}
                    className="text-2xl p-2 hover:bg-[#ebebea] rounded transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title */}
          <input
            type="text"
            value={pageTitle}
            onChange={(e) => onUpdateTitle(e.target.value)}
            placeholder="제목 없음"
            className="w-full text-4xl font-bold text-[#37352f] placeholder:text-[#e3e2e0] focus:outline-none bg-transparent"
          />

          {/* Action buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-[#91918e]">
            <button className="flex items-center gap-1 hover:bg-[#ebebea] px-2 py-1 rounded transition-colors">
              <Smile className="w-4 h-4" />
              <span>아이콘 추가</span>
            </button>
            <button className="flex items-center gap-1 hover:bg-[#ebebea] px-2 py-1 rounded transition-colors">
              <ImageIcon className="w-4 h-4" />
              <span>커버 추가</span>
            </button>
            <button className="flex items-center gap-1 hover:bg-[#ebebea] px-2 py-1 rounded transition-colors">
              <MessageSquare className="w-4 h-4" />
              <span>댓글 추가</span>
            </button>
          </div>
        </div>

        {/* Blocks */}
        <div className="mt-8 space-y-1">
          {blocks.map((block, index) => (
            <div
              key={block.id}
              className="group relative flex items-start gap-1"
              onMouseEnter={() => setHoveredBlockId(block.id)}
              onMouseLeave={() => setHoveredBlockId(null)}
            >
              {/* Block Controls */}
              <div
                className={cn(
                  "absolute -left-14 flex items-center gap-0.5 transition-opacity",
                  hoveredBlockId === block.id ? "opacity-100" : "opacity-0"
                )}
              >
                <button
                  onClick={addNewBlock}
                  className="p-1 rounded hover:bg-[#ebebea] text-[#91918e]"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button className="p-1 rounded hover:bg-[#ebebea] text-[#91918e] cursor-grab">
                  <GripVertical className="w-4 h-4" />
                </button>
              </div>

              {/* Block Content */}
              <BlockContent
                block={block}
                contentRef={(el) => (contentRefs.current[block.id] = el)}
                onChange={(content) => handleBlockChange(block.id, content)}
                onKeyDown={(e) => handleBlockKeyDown(e, block, index)}
                onToggleTodo={() => toggleTodo(block.id)}
                isFocused={focusedBlockId === block.id}
                onFocus={() => setFocusedBlockId(block.id)}
                onBlur={() => setFocusedBlockId(null)}
              />
            </div>
          ))}

          {/* Empty state / Add block */}
          <div
            onClick={addNewBlock}
            className="py-1 text-[#91918e] cursor-text hover:bg-[#ebebea] rounded px-1 transition-colors"
          >
            {blocks.length === 0 && (
              <span>{"'/'를 입력해 명령어를 사용하세요"}</span>
            )}
          </div>
        </div>
      </div>

      {/* Slash Command Menu */}
      {showSlashMenu && (
        <div
          className="fixed bg-white rounded-lg shadow-lg border border-[#e8e8e6] py-2 w-72 z-50"
          style={{ top: slashMenuPosition.top, left: slashMenuPosition.left }}
        >
          <div className="px-3 py-2 text-xs font-medium text-[#91918e]">기본 블록</div>
          <SlashMenuItem icon={<Type className="w-4 h-4" />} title="텍스트" description="일반 텍스트를 작성합니다" onClick={() => setShowSlashMenu(false)} />
          <SlashMenuItem icon={<Type className="w-5 h-5" />} title="제목 1" description="큰 제목" onClick={() => setShowSlashMenu(false)} />
          <SlashMenuItem icon={<Type className="w-4 h-4" />} title="제목 2" description="중간 제목" onClick={() => setShowSlashMenu(false)} />
          <SlashMenuItem icon={<List className="w-4 h-4" />} title="글머리 기호 목록" description="간단한 목록을 만듭니다" onClick={() => setShowSlashMenu(false)} />
          <SlashMenuItem icon={<ListOrdered className="w-4 h-4" />} title="번호 매기기 목록" description="번호가 있는 목록입니다" onClick={() => setShowSlashMenu(false)} />
          <SlashMenuItem icon={<CheckSquare className="w-4 h-4" />} title="할 일 목록" description="할 일을 추적합니다" onClick={() => setShowSlashMenu(false)} />
          <SlashMenuItem icon={<Quote className="w-4 h-4" />} title="인용" description="인용문을 작성합니다" onClick={() => setShowSlashMenu(false)} />
          <SlashMenuItem icon={<Minus className="w-4 h-4" />} title="구분선" description="블록을 시각적으로 나눕니다" onClick={() => setShowSlashMenu(false)} />
        </div>
      )}
    </div>
  )
}

interface BlockContentProps {
  block: NotionBlock
  contentRef: (el: HTMLDivElement | null) => void
  onChange: (content: string) => void
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void
  onToggleTodo: () => void
  isFocused: boolean
  onFocus: () => void
  onBlur: () => void
}

function BlockContent({
  block,
  contentRef,
  onChange,
  onKeyDown,
  onToggleTodo,
  isFocused,
  onFocus,
  onBlur,
}: BlockContentProps) {
  const getBlockStyles = () => {
    switch (block.type) {
      case "heading1":
        return "text-3xl font-bold"
      case "heading2":
        return "text-2xl font-semibold"
      case "heading3":
        return "text-xl font-medium"
      case "quote":
        return "border-l-4 border-[#37352f] pl-4 italic"
      case "code":
        return "font-mono bg-[#f7f6f3] px-4 py-3 rounded"
      default:
        return ""
    }
  }

  if (block.type === "divider") {
    return <hr className="w-full border-t border-[#e8e8e6] my-2" />
  }

  if (block.type === "todo") {
    return (
      <div className="flex items-start gap-2 w-full py-1">
        <button
          onClick={onToggleTodo}
          className={cn(
            "mt-0.5 w-4 h-4 border-2 rounded flex items-center justify-center transition-colors",
            block.checked
              ? "bg-[#2383e2] border-[#2383e2] text-white"
              : "border-[#c3c3c1]"
          )}
        >
          {block.checked && (
            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
              <path d="M6.5 11.5L3 8l1-1 2.5 2.5L11 5l1 1-5.5 5.5z" />
            </svg>
          )}
        </button>
        <div
          ref={contentRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.textContent || "")}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          className={cn(
            "flex-1 focus:outline-none",
            block.checked && "line-through text-[#91918e]"
          )}
        >
          {block.content}
        </div>
      </div>
    )
  }

  if (block.type === "bullet") {
    return (
      <div className="flex items-start gap-2 w-full py-1">
        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#37352f]" />
        <div
          ref={contentRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.textContent || "")}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          className="flex-1 focus:outline-none"
        >
          {block.content}
        </div>
      </div>
    )
  }

  if (block.type === "numbered") {
    return (
      <div className="flex items-start gap-2 w-full py-1">
        <span className="text-[#37352f]">1.</span>
        <div
          ref={contentRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.textContent || "")}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          className="flex-1 focus:outline-none"
        >
          {block.content}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={contentRef}
      contentEditable
      suppressContentEditableWarning
      onInput={(e) => onChange(e.currentTarget.textContent || "")}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      data-placeholder={block.content === "" ? "내용을 입력하세요..." : undefined}
      className={cn(
        "w-full py-1 focus:outline-none text-[#37352f] empty:before:content-[attr(data-placeholder)] empty:before:text-[#e3e2e0]",
        getBlockStyles()
      )}
    >
      {block.content}
    </div>
  )
}

interface SlashMenuItemProps {
  icon: React.ReactNode
  title: string
  description: string
  onClick: () => void
}

function SlashMenuItem({ icon, title, description, onClick }: SlashMenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-[#ebebea] transition-colors text-left"
    >
      <div className="w-10 h-10 rounded bg-white border border-[#e8e8e6] flex items-center justify-center text-[#91918e]">
        {icon}
      </div>
      <div>
        <div className="text-sm text-[#37352f]">{title}</div>
        <div className="text-xs text-[#91918e]">{description}</div>
      </div>
    </button>
  )
}
