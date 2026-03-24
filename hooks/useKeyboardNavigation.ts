'use client'

import { useEffect, useCallback, useRef } from 'react'

type KeyboardHandler = (event: KeyboardEvent) => void

interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  shift?: boolean
  alt?: boolean
  handler: KeyboardHandler
  description?: string
}

// Global keyboard shortcuts
const globalShortcuts: KeyboardShortcut[] = []

// Hook for registering global keyboard shortcuts
export function useKeyboardShortcut(shortcut: KeyboardShortcut) {
  const handlerRef = useRef<KeyboardHandler>(shortcut.handler)

  useEffect(() => {
    handlerRef.current = shortcut.handler
  }, [shortcut.handler])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key, ctrl, shift, alt } = shortcut
      
      // Check if modifier keys match
      const ctrlMatch = ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey
      const shiftMatch = shift ? event.shiftKey : !event.shiftKey
      const altMatch = alt ? event.altKey : !event.altKey
      
      // Check if the key matches (case insensitive)
      const keyMatch = event.key.toLowerCase() === key.toLowerCase() ||
        event.code.toLowerCase() === key.toLowerCase()

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        event.preventDefault()
        handlerRef.current(event)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcut.key, shortcut.ctrl, shortcut.shift, shortcut.alt])
}

// Common keyboard shortcuts hook
export function useCommonKeyboardShortcuts() {
  // Press Escape to close modal/dropdown
  useKeyboardShortcut({
    key: 'Escape',
    handler: () => {
      // Dispatch custom event for modals to listen
      window.dispatchEvent(new CustomEvent('escape-pressed'))
    },
    description: 'Tutup modal atau dropdown',
  })

  // Press Enter to confirm
  useKeyboardShortcut({
    key: 'Enter',
    handler: () => {
      window.dispatchEvent(new CustomEvent('enter-pressed'))
    },
    description: 'Konfirmasi tindakan',
  })

  // Ctrl/Cmd + K for search
  useKeyboardShortcut({
    key: 'k',
    ctrl: true,
    handler: () => {
      const searchInput = document.querySelector('[data-search-input]') as HTMLInputElement
      searchInput?.focus()
    },
    description: 'Fokus ke input pencarian',
  })

  // Ctrl/Cmd + / for help
  useKeyboardShortcut({
    key: '/',
    ctrl: true,
    handler: () => {
      window.dispatchEvent(new CustomEvent('help-shortcut'))
    },
    description: 'Buka bantuan',
  })
}

// Hook for keyboard navigation in lists
export function useListKeyboardNavigation(
  itemCount: number,
  onSelect: (index: number) => void,
  options?: {
    initialIndex?: number
    circular?: boolean
  }
) {
  const { initialIndex = -1, circular = false } = options || {}
  const selectedIndexRef = useRef(initialIndex)

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    let newIndex = selectedIndexRef.current

    switch (event.key) {
      case 'ArrowDown':
      case 'j':
        event.preventDefault()
        newIndex = circular
          ? (selectedIndexRef.current + 1) % itemCount
          : Math.min(selectedIndexRef.current + 1, itemCount - 1)
        break
      case 'ArrowUp':
      case 'k':
        event.preventDefault()
        newIndex = circular
          ? (selectedIndexRef.current - 1 + itemCount) % itemCount
          : Math.max(selectedIndexRef.current - 1, 0)
        break
      case 'Home':
        event.preventDefault()
        newIndex = 0
        break
      case 'End':
        event.preventDefault()
        newIndex = itemCount - 1
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (selectedIndexRef.current >= 0) {
          onSelect(selectedIndexRef.current)
        }
        break
      default:
        return
    }

    selectedIndexRef.current = newIndex
    return newIndex
  }, [itemCount, onSelect, circular])

  return {
    selectedIndex: selectedIndexRef.current,
    handleKeyDown,
    setSelectedIndex: (index: number) => {
      selectedIndexRef.current = index
    },
  }
}

// Focus trap hook
export function useFocusTrap(containerRef: React.RefObject<HTMLElement>, active: boolean = true) {
  useEffect(() => {
    if (!active || !containerRef.current) return

    const container = containerRef.current
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement?.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement?.focus()
        }
      }
    }

    container.addEventListener('keydown', handleTabKey)
    
    // Focus first element
    firstElement?.focus()

    return () => {
      container.removeEventListener('keydown', handleTabKey)
    }
  }, [containerRef, active])
}

// Skip to content hook
export function useSkipToContent() {
  useKeyboardShortcut({
    key: 'Tab',
    shift: true,
    handler: () => {
      const skipLink = document.getElementById('skip-to-content')
      skipLink?.focus()
    },
  })
}

// Trap focus within element
export function trapFocus(element: HTMLElement) {
  const focusableElements = element.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )
  
  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Tab') return

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault()
        lastElement?.focus()
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault()
        firstElement?.focus()
      }
    }
  }

  element.addEventListener('keydown', handleKeyDown)
  
  return () => {
    element.removeEventListener('keydown', handleKeyDown)
  }
}

// Export keyboard shortcuts list
export function getRegisteredShortcuts(): { key: string; description?: string }[] {
  return globalShortcuts.map(s => ({ key: s.key, description: s.description }))
}
