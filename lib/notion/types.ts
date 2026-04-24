export type BlockType =
  | "text"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bullet"
  | "numbered"
  | "todo"
  | "quote"
  | "code"
  | "divider"

export type NotionBlock = {
  id: string
  type: BlockType
  content: string
  checked?: boolean
}

export type NotionPage = {
  id: string
  title: string
  icon: string
  blocks: NotionBlock[]
  children?: NotionPage[]
}
