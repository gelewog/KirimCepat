'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import CodeBlock from '@tiptap/extension-code-block'
import HorizontalRule from '@tiptap/extension-horizontal-rule'
import Typography from '@tiptap/extension-typography'
import { 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  Strikethrough,
  List, 
  ListOrdered, 
  CheckSquare,
  Heading1, 
  Heading2, 
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Quote,
  Code,
  FileCode,
  Table as TableIcon,
  Image as ImageIcon,
  Link as LinkIcon,
  Minus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Highlighter,
  Undo,
  Redo,
  Palette
} from 'lucide-react'
import { useCallback, useEffect } from 'react'

interface TiptapEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
}

export default function TiptapEditor({ content, onChange, placeholder = 'Tulis konten artikel di sini...' }: TiptapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-500 underline',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg',
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Highlight.configure({
        multicolor: true,
      }),
      TextStyle,
      Color,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow.configure({}),
      TableCell.configure({}),
      TableHeader.configure({}),
      CodeBlock,
      HorizontalRule,
      Typography,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'prose prose-lg dark:prose-invert max-w-none focus:outline-none min-h-[400px] px-6 py-4',
      },
    },
  })

  // Update content when prop changes
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  const addLink = useCallback(() => {
    if (!editor) return
    
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('URL', previousUrl)

    if (url === null) return

    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  const addImage = useCallback(() => {
    if (!editor) return
    
    const url = window.prompt('URL Gambar')

    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }, [editor])

  const setLink = useCallback(() => {
    if (!editor) return
    addLink()
  }, [editor, addLink])

  if (!editor) {
    return (
      <div className="min-h-[400px] border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 animate-pulse">
        <div className="h-12 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-750 rounded-t-lg" />
        <div className="p-4 space-y-3">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
        </div>
      </div>
    )
  }

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
        {/* Undo/Redo */}
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
          <Undo className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
          <Redo className="w-4 h-4" />
        </ToolbarButton>
        
        <ToolbarDivider />

        {/* Text Formatting */}
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleBold().run()} 
          active={editor.isActive('bold')}
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleItalic().run()} 
          active={editor.isActive('italic')}
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleUnderline().run()} 
          active={editor.isActive('underline')}
        >
          <UnderlineIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleStrike().run()} 
          active={editor.isActive('strike')}
        >
          <Strikethrough className="w-4 h-4" />
        </ToolbarButton>
        
        <ToolbarDivider />

        {/* Color Picker */}
        <div className="relative group">
          <ToolbarButton>
            <Palette className="w-4 h-4" />
          </ToolbarButton>
          <div className="absolute top-full left-0 mt-1 p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg hidden group-hover:flex gap-1 flex-wrap w-48 z-50">
            <ColorButton color="#000000" editor={editor} />
            <ColorButton color="#374151" editor={editor} />
            <ColorButton color="#6b7280" editor={editor} />
            <ColorButton color="#ef4444" editor={editor} />
            <ColorButton color="#f97316" editor={editor} />
            <ColorButton color="#eab308" editor={editor} />
            <ColorButton color="#22c55e" editor={editor} />
            <ColorButton color="#06b6d4" editor={editor} />
            <ColorButton color="#3b82f6" editor={editor} />
            <ColorButton color="#8b5cf6" editor={editor} />
            <ColorButton color="#ec4899" editor={editor} />
            <button
              onClick={() => editor.chain().focus().unsetColor().run()}
              className="w-6 h-6 rounded flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Highlight */}
        <div className="relative group">
          <ToolbarButton 
            active={editor.isActive('highlight')}
          >
            <Highlighter className="w-4 h-4" />
          </ToolbarButton>
          <div className="absolute top-full left-0 mt-1 p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg hidden group-hover:flex gap-1 z-50">
            <button
              onClick={() => editor.chain().focus().toggleHighlight({ color: '#fef08a' }).run()}
              className="w-6 h-6 rounded bg-yellow-200 hover:bg-yellow-300"
            />
            <button
              onClick={() => editor.chain().focus().toggleHighlight({ color: '#bbf7d0' }).run()}
              className="w-6 h-6 rounded bg-green-200 hover:bg-green-300"
            />
            <button
              onClick={() => editor.chain().focus().toggleHighlight({ color: '#bfdbfe' }).run()}
              className="w-6 h-6 rounded bg-blue-200 hover:bg-blue-300"
            />
            <button
              onClick={() => editor.chain().focus().toggleHighlight({ color: '#fbcfe8' }).run()}
              className="w-6 h-6 rounded bg-pink-200 hover:bg-pink-300"
            />
            <button
              onClick={() => editor.chain().focus().unsetHighlight().run()}
              className="w-6 h-6 rounded flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200"
            >
              ✕
            </button>
          </div>
        </div>

        <ToolbarDivider />

        {/* Headings */}
        <ToolbarDropdown
          icon={<Heading1 className="w-4 h-4" />}
          active={editor.isActive('heading', { level: 1 }) || editor.isActive('heading', { level: 2 }) || 
                  editor.isActive('heading', { level: 3 }) || editor.isActive('heading', { level: 4 })}
          items={[
            { label: 'Heading 1', onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }) },
            { label: 'Heading 2', onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
            { label: 'Heading 3', onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }) },
            { label: 'Heading 4', onClick: () => editor.chain().focus().toggleHeading({ level: 4 }).run(), active: editor.isActive('heading', { level: 4 }) },
            { label: 'Heading 5', onClick: () => editor.chain().focus().toggleHeading({ level: 5 }).run(), active: editor.isActive('heading', { level: 5 }) },
            { label: 'Heading 6', onClick: () => editor.chain().focus().toggleHeading({ level: 6 }).run(), active: editor.isActive('heading', { level: 6 }) },
            { label: 'Paragraph', onClick: () => editor.chain().focus().setParagraph().run(), active: editor.isActive('paragraph') },
          ]}
        />

        <ToolbarDivider />

        {/* Lists */}
        <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')}>
          <List className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')}>
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive('taskList')}>
          <CheckSquare className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Blocks */}
        <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')}>
          <Quote className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')}>
          <Code className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')}>
          <FileCode className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Table */}
        <ToolbarButton onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
          <TableIcon className="w-4 h-4" />
        </ToolbarButton>

        {/* Image */}
        <ToolbarButton onClick={addImage}>
          <ImageIcon className="w-4 h-4" />
        </ToolbarButton>

        {/* Link */}
        <ToolbarButton onClick={setLink} active={editor.isActive('link')}>
          <LinkIcon className="w-4 h-4" />
        </ToolbarButton>

        {/* Horizontal Rule */}
        <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Text Alignment */}
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })}>
          <AlignLeft className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })}>
          <AlignCenter className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })}>
          <AlignRight className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })}>
          <AlignJustify className="w-4 h-4" />
        </ToolbarButton>
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} />
    </div>
  )
}

// Toolbar Components
interface ToolbarButtonProps {
  children: React.ReactNode
  onClick?: () => void
  active?: boolean
  disabled?: boolean
  dark?: boolean
}

function ToolbarButton({ children, onClick, active, disabled, dark }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        p-2 rounded transition-colors
        ${dark 
          ? 'text-white hover:bg-gray-600 disabled:opacity-50' 
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50'
        }
        ${active ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400' : ''}
      `}
    >
      {children}
    </button>
  )
}

function ToolbarDivider() {
  return <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />
}

interface ToolbarDropdownProps {
  icon: React.ReactNode
  active?: boolean
  items: Array<{
    label: string
    onClick: () => void
    active?: boolean
  }>
}

function ToolbarDropdown({ icon, active, items }: ToolbarDropdownProps) {
  return (
    <div className="relative group">
      <button className={`
        p-2 rounded transition-colors flex items-center gap-1
        text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600
        ${active ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400' : ''}
      `}>
        {icon}
      </button>
      <div className="absolute top-full left-0 mt-1 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg hidden group-hover:block z-50 min-w-[140px]">
        {items.map((item, index) => (
          <button
            key={index}
            onClick={item.onClick}
            className={`
              w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700
              ${item.active ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/50' : 'text-gray-700 dark:text-gray-300'}
            `}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

interface ColorButtonProps {
  color: string
  editor: any
}

function ColorButton({ color, editor }: ColorButtonProps) {
  return (
    <button
      onClick={() => editor.chain().focus().setColor(color).run()}
      className="w-6 h-6 rounded hover:scale-110 transition-transform"
      style={{ backgroundColor: color }}
    />
  )
}
