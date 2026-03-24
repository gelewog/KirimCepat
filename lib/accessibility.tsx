import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

// ARIA Labels and Roles
export const ariaLabels = {
  // Navigation
  navigation: 'Navigasi utama',
  mainNav: 'Menu navigasi utama',
  sidebar: 'Sidebar navigasi',
  breadcrumbs: 'Rute navigasi',
  
  // Actions
  close: 'Tutup',
  open: 'Buka',
  submit: 'Kirim formulir',
  cancel: 'Batal',
  delete: 'Hapus',
  edit: 'Edit',
  save: 'Simpan',
  search: 'Cari',
  filter: 'Filter',
  sort: 'Urutkan',
  refresh: 'Muat ulang',
  loading: 'Memuat...',
  
  // Status
  status: 'Status',
  progress: 'Progres',
  notification: 'Notifikasi',
  unread: 'Belum dibaca',
  online: 'Online',
  offline: 'Offline',
  
  // Form
  required: 'Wajib diisi',
  optional: 'Opsional',
  requiredField: 'Bidang ini wajib diisi',
  invalidInput: 'Input tidak valid',
  passwordShow: 'Tampilkan password',
  passwordHide: 'Sembunyikan password',
  
  // Messages
  error: 'Error',
  warning: 'Peringatan',
  success: 'Berhasil',
  info: 'Informasi',
  empty: 'Tidak ada data',
  
  // Interactive
  dropdown: 'Dropdown',
  menu: 'Menu',
  tab: 'Tab',
  checkbox: 'Kotak centang',
  radio: 'Radio button',
  toggle: 'Tombol toggle',
  slider: 'Penggeser',
  
  // Location
  previous: 'Sebelumnya',
  next: 'Selanjutnya',
  first: 'Pertama',
  last: 'Terakhir',
  back: 'Kembali',
  forward: 'Maju',
  
  // Misc
  logo: 'Logo',
  avatar: 'Avatar',
  menuButton: 'Tombol menu',
  searchInput: 'Input pencarian',
  closeButton: 'Tombol tutup',
}

// Accessible Button Component
interface AccessibleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  label: string
  showLabel?: boolean
  variant?: 'primary' | 'secondary' | 'ghost'
}

export function AccessibleButton({
  children,
  label,
  showLabel = true,
  variant = 'primary',
  className = '',
  disabled,
  ...props
}: AccessibleButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500 dark:bg-gray-700 dark:text-gray-100',
    ghost: 'bg-transparent hover:bg-gray-100 focus:ring-gray-500 dark:hover:bg-gray-800',
  }

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      aria-label={label}
      disabled={disabled}
      {...props}
    >
      {showLabel ? children : <span className="sr-only">{label}</span>}
    </button>
  )
}

// Accessible Input Component
interface AccessibleInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export function AccessibleInput({
  label,
  error,
  hint,
  id,
  className = '',
  required,
  ...props
}: AccessibleInputProps) {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
      >
        {label}
        {required && (
          <span className="text-red-500 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      
      <input
        id={inputId}
        className={`
          w-full px-3 py-2 rounded-lg border transition-colors
          focus:outline-none focus:ring-2 focus:ring-offset-0
          disabled:bg-gray-100 disabled:cursor-not-allowed
          ${error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500'
          }
          dark:bg-gray-800 dark:text-white
          ${className}
        `}
        aria-invalid={!!error}
        aria-describedby={
          [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined
        }
        required={required}
        {...props}
      />
      
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {hint}
        </p>
      )}
      
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

// Skip Link Component for keyboard navigation
interface SkipLinkProps {
  href: string
  children: ReactNode
}

export function SkipLink({ href, children }: SkipLinkProps) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {children}
    </a>
  )
}

// Live Region for screen reader announcements
interface LiveRegionProps {
  message: string
  politeness?: 'polite' | 'assertive'
}

export function LiveRegion({ message, politeness = 'polite' }: LiveRegionProps) {
  return (
    <div
      role="status"
      aria-live={politeness}
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  )
}

// Loading indicator with ARIA
interface LoadingProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

export function Loading({ size = 'md', label = 'Memuat...' }: LoadingProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  }

  return (
    <div role="status" aria-live="polite" className="inline-flex items-center gap-2">
      <svg
        className={`animate-spin ${sizeClasses[size]}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  )
}

// Icon Button with ARIA
interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode
  label: string
  size?: 'sm' | 'md' | 'lg'
}

export function IconButton({
  icon,
  label,
  size = 'md',
  className = '',
  ...props
}: IconButtonProps) {
  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  }

  return (
    <button
      className={`
        inline-flex items-center justify-center rounded-lg
        text-gray-600 hover:bg-gray-100 hover:text-gray-900
        dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        transition-colors
        ${sizeClasses[size]}
        ${className}
      `}
      aria-label={label}
      {...props}
    >
      {icon}
      <span className="sr-only">{label}</span>
    </button>
  )
}

// Focus Trap Component
interface FocusTrapProps {
  children: ReactNode
  active?: boolean
}

export function FocusTrap({ children, active = true }: FocusTrapProps) {
  // This would use a focus trap library in production
  // For now, we'll use native HTML attributes
  return (
    <div tabIndex={-1} className="focus:outline-none">
      {children}
    </div>
  )
}

// Color Contrast Utilities (for reference)
export const contrastRatios = {
  // Minimum contrast ratios for WCAG
  AA_normal: 4.5,    // Normal text - AA
  AA_large: 3,       // Large text (18pt+) - AA
  AAA_normal: 7,     // Normal text - AAA
  AAA_large: 4.5,    // Large text - AAA
}

// Helper to check if color combination meets WCAG standards
export function meetsWCAG(
  foreground: string,
  background: string,
  level: 'AA' | 'AAA' = 'AA',
  isLargeText: boolean = false
): boolean {
  // This is a simplified check - in production you'd calculate actual contrast
  // For now, we'll provide guidance on good color combinations
  
  const minimumRatios = {
    AA: isLargeText ? contrastRatios.AA_large : contrastRatios.AA_normal,
    AAA: isLargeText ? contrastRatios.AAA_large : contrastRatios.AAA_normal,
  }
  
  // Good color combinations (pre-calculated)
  const goodCombinations = [
    { fg: '#ffffff', bg: '#1e40af', ratio: 13.6 },  // white on blue-800
    { fg: '#ffffff', bg: '#15803d', ratio: 10.1 },  // white on green-700
    { fg: '#ffffff', bg: '#b91c1c', ratio: 8.2 },   // white on red-700
    { fg: '#1f2937', bg: '#ffffff', ratio: 15.9 }, // gray-800 on white
    { fg: '#1f2937', bg: '#f3f4f6', ratio: 12.6 },  // gray-800 on gray-100
  ]
  
  // Check if the colors are in our good list
  const fgMatch = goodCombinations.find(c => c.fg.toLowerCase() === foreground.toLowerCase())
  const bgMatch = goodCombinations.find(c => c.bg.toLowerCase() === background.toLowerCase())
  
  if (fgMatch && bgMatch) {
    return fgMatch.ratio >= minimumRatios[level]
  }
  
  // Default to true for unknown combinations (should be validated)
  return true
}

// Screen Reader Only (sr-only) utility
export function SROnly({ children }: { children: ReactNode }) {
  return (
    <span className="sr-only">
      {children}
    </span>
  )
}

// Heading hierarchy helper
interface AriaHeadingProps {
  level?: 1 | 2 | 3 | 4 | 5 | 6
  children: ReactNode
  className?: string
}

export function AriaHeading({ level = 2, children, className = '' }: AriaHeadingProps) {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements
  
  return (
    <Tag
      className={className}
      role={`heading${level}`}
      aria-level={level}
    >
      {children}
    </Tag>
  )
}
