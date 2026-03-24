'use client'

import useSWR from 'swr'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useTheme } from '@/components/ThemeProvider'
import { RoleType } from '@/types'
import { useSidebar } from './SidebarContext'
import { motion, AnimatePresence } from 'framer-motion'

interface AdminSidebarProps {
  role: RoleType
}

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  badge?: number
  badgeColor?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  isNew?: boolean
  isLoadingBadge?: boolean
  children?: NavItem[]
}

interface NavGroup {
  title: string
  items: NavItem[]
  icon?: React.ReactNode
}

// Fetcher function for SWR
const fetcher = (url: string) => fetch(url).then((res) => res.json())

// Badge data type from API
interface BadgeData {
  menu: string
  badge_type: string
  count: number
  latest_data_at: string
  last_read_at: string | null
}

// Skeleton component for badge loading
function BadgeSkeleton({ width = 'w-8' }: { width?: string }) {
  return (
    <div className={`${width} h-5 rounded-full animate-pulse bg-gray-300 dark:bg-gray-600`} />
  )
}
const Icons = {
  dashboard: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 13H11V3H3V13ZM3 21H11V15H3V21ZM13 21H21V11H13V21ZM13 3V9H21V3H13Z" fill="currentColor"/>
    </svg>
  ),
  deliveries: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 8H17V4H3C1.9 4 1 4.9 1 6V17H3C3 18.66 4.34 20 6 20C7.66 20 9 18.66 9 17H15C15 18.66 16.34 20 18 20C19.66 20 21 18.66 21 17H23V12L20 8ZM19.5 9.5L21.46 12H17V9.5H19.5ZM6 18C5.45 18 5 17.55 5 17C5 16.45 5.45 16 6 16C6.55 16 7 16.45 7 17C7 17.55 6.55 18 6 18ZM18 18C17.45 18 17 17.55 17 17C17 16.45 17.45 16 18 16C18.55 16 19 16.45 19 17C19 17.55 18.55 18 18 18Z" fill="currentColor"/>
    </svg>
  ),
  add: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" fill="currentColor"/>
    </svg>
  ),
  customers: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 11C17.66 11 19 9.66 19 8C19 6.34 17.66 5 16 5C14.34 5 13 6.34 13 8C13 9.66 14.34 11 16 11ZM8 11C9.66 11 11 9.66 11 8C11 6.34 9.66 5 8 5C6.34 5 5 6.34 5 8C5 9.66 6.34 11 8 11ZM8 13C5.79 13 2 14.08 2 16.25V19H14V16.25C14 14.08 10.21 13 8 13ZM16 13C15.71 13 15.38 13.02 15 13.05C16.19 13.89 17 15.02 17 16.25V19H22V16.25C22 14.08 18.21 13 16 13Z" fill="currentColor"/>
    </svg>
  ),
  items: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 6H16V4C16 2.89 15.11 2 14 2H10C8.89 2 8 2.89 8 4V6H4C2.89 6 2.01 6.89 2.01 8L2 19C2 20.11 2.89 21 4 21H20C21.11 21 22 20.11 22 19V8C22 6.89 21.11 6 20 6ZM10 4H14V6H10V4ZM12 14C10.34 14 9 12.66 9 11V9H11V11C11 11.55 11.45 12 12 12C12.55 12 13 11.55 13 11V9H15V11C15 12.66 13.66 14 12 14Z" fill="currentColor"/>
    </svg>
  ),
  couriers: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 12C20 7.58 16.42 4 12 4C7.58 4 4 7.58 4 12C4 16.42 7.58 20 12 20C16.42 20 20 16.42 20 12ZM18 12C18 13.85 17.37 15.54 16.31 16.9L12 12V6.05C15.18 6.55 18 9.46 18 12Z" fill="currentColor"/>
    </svg>
  ),
  reports: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 13H8V21H3V13ZM10 3H15V21H10V3ZM17 8H22V21H17V8Z" fill="currentColor"/>
    </svg>
  ),
  gps: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C8.13 2 5 5.13 5 9C5 13.17 9.42 18.92 11.24 21.11C11.64 21.59 12.37 21.59 12.77 21.11C14.58 18.92 19 13.17 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" fill="currentColor"/>
    </svg>
  ),
  issues: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
    </svg>
  ),
  settings: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19.14 12.94C19.18 12.64 19.2 12.33 19.2 12C19.2 11.68 19.18 11.36 19.13 11.06L21.16 9.48C21.34 9.34 21.39 9.07 21.28 8.87L19.36 5.55C19.24 5.33 18.99 5.26 18.77 5.33L16.38 6.29C15.88 5.91 15.35 5.59 14.76 5.35L14.4 2.81C14.36 2.57 14.16 2.4 13.92 2.4H10.08C9.84 2.4 9.64 2.57 9.6 2.81L9.24 5.35C8.65 5.59 8.12 5.92 7.62 6.29L5.23 5.33C5.01 5.25 4.76 5.33 4.64 5.55L2.72 8.87C2.6 9.08 2.65 9.34 2.84 9.48L4.87 11.06C4.82 11.36 4.8 11.69 4.8 12C4.8 12.31 4.82 12.64 4.87 12.94L2.84 14.52C2.66 14.66 2.61 14.93 2.72 15.13L4.64 18.45C4.76 18.67 5.01 18.74 5.23 18.67L7.62 17.71C8.12 18.09 8.65 18.41 9.24 18.65L9.6 21.19C9.65 21.43 9.84 21.6 10.08 21.6H13.92C14.16 21.6 14.36 21.43 14.4 21.19L14.76 18.65C15.35 18.41 15.88 18.09 16.38 17.71L18.77 18.67C19 18.75 19.25 18.67 19.36 18.45L21.28 15.13C21.4 14.92 21.34 14.66 21.16 14.52L19.14 12.94ZM12 15.6C10.02 15.6 8.4 13.98 8.4 12C8.4 10.02 10.02 8.4 12 8.4C13.98 8.4 15.6 10.02 15.6 12C15.6 13.98 13.98 15.6 12 15.6Z" fill="currentColor"/>
    </svg>
  ),
  users: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 11C17.66 11 19 9.66 19 8C19 6.34 17.66 5 16 5C14.34 5 13 6.34 13 8C13 9.66 14.34 11 16 11ZM8 11C9.66 11 11 9.66 11 8C11 6.34 9.66 5 8 5C6.34 5 5 6.34 5 8C5 9.66 6.34 11 8 11ZM8 13C5.79 13 2 14.08 2 16.25V19H14V16.25C14 14.08 10.21 13 8 13ZM16 13C15.71 13 15.38 13.02 15 13.05C16.19 13.89 17 15.02 17 16.25V19H22V16.25C22 14.08 18.21 13 16 13Z" fill="currentColor"/>
    </svg>
  ),
  audit: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 2H6C4.9 2 4.01 2.9 4.01 4L4 20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" fill="currentColor"/>
    </svg>
  ),
  config: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19.43 12.98C19.47 12.66 19.5 12.34 19.5 12C19.5 11.66 19.47 11.34 19.43 11.02L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.48 5.32 14.87 5.07L14.49 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.51 2.42L9.13 5.07C8.52 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11.02C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.66 4.57 12.98L2.46 14.63C2.27 14.78 2.22 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.04 4.95 18.95L7.44 17.95C7.96 18.34 8.52 18.68 9.13 18.93L9.51 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.49 21.58L14.87 18.93C15.48 18.68 16.04 18.34 16.56 17.95L19.05 18.95C19.27 19.04 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.98ZM12 15.5C10.07 15.5 8.5 13.93 8.5 12C8.5 10.07 10.07 8.5 12 8.5C13.93 8.5 15.5 10.07 15.5 12C15.5 13.93 13.93 15.5 12 15.5Z" fill="currentColor"/>
    </svg>
  ),
  help: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 19H11V17H13V19ZM15.07 11.25L14.17 12.17C13.45 12.9 13 13.5 13 15H11V14.5C11 13.4 11.45 12.4 12.17 11.67L13.41 10.41C13.78 10.05 14 9.55 14 9C14 7.9 13.1 7 12 7C10.9 7 10 7.9 10 9H8C8 6.79 9.79 5 12 5C14.21 5 16 6.79 16 9C16 9.88 15.64 10.68 15.07 11.25Z" fill="currentColor"/>
    </svg>
  ),
  backup: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4C9.11 4 6.6 5.64 5.35 8.04C2.34 8.36 0 10.91 0 14C0 17.31 2.69 20 6 20H19C21.76 20 24 17.76 24 15C24 12.36 21.95 10.22 19.35 10.04ZM14 13V17H10V13H7L12 8L17 13H14Z" fill="currentColor"/>
    </svg>
  ),

  chevronDown: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 10L12 15L17 10H7Z" fill="currentColor"/>
    </svg>
  ),
  chevronRight: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 7L15 12L10 17V7Z" fill="currentColor"/>
    </svg>
  ),
  menu: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 18H21V16H3V18ZM3 13H21V11H3V13ZM3 6V8H21V6H3Z" fill="currentColor"/>
    </svg>
  ),
  search: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15.5 14H14.71L14.43 13.73C15.41 12.59 16 11.11 16 9.5C16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16C11.11 16 12.59 15.41 13.73 14.43L14 14.71V15.5L19 20.49L20.49 19L15.5 14ZM9.5 14C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14Z" fill="currentColor"/>
    </svg>
  ),
  notification: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 22C13.1 22 14 21.1 14 20H10C10 21.1 10.9 22 12 22ZM18 16V11C18 7.93 16.37 5.36 13.5 4.68V4C13.5 3.17 12.83 2.5 12 2.5C11.17 2.5 10.5 3.17 10.5 4V4.68C7.64 5.36 6 7.92 6 11V16L4 18V19H20V18L18 16Z" fill="currentColor"/>
    </svg>
  ),
  sun: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 7C9.24 7 7 9.24 7 12C7 14.76 9.24 17 12 17C14.76 17 17 14.76 17 12C17 9.24 14.76 7 12 7ZM12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 9 12 9C13.66 9 15 10.34 15 12C15 13.66 13.66 15 12 15ZM20 11H23V13H20V11ZM1 11H4V13H1V11ZM13 1V4H11V1H13ZM13 20V23H11V20H13ZM4.92 3.5L7.05 5.63L5.63 7.05L3.5 4.92L4.92 3.5ZM18.37 16.95L20.5 19.08L19.08 20.5L16.95 18.37L18.37 16.95ZM19.08 3.5L20.5 4.92L18.37 7.05L16.95 5.63L19.08 3.5ZM5.63 16.95L7.05 18.37L4.92 20.5L3.5 19.08L5.63 16.95Z" fill="currentColor"/>
    </svg>
  ),
  moon: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12C21 11.54 20.96 11.08 20.9 10.64C19.92 12.01 18.32 12.9 16.5 12.9C13.52 12.9 11.1 10.48 11.1 7.5C11.1 5.69 12 4.09 13.36 3.1C12.92 3.04 12.46 3 12 3Z" fill="currentColor"/>
    </svg>
  ),
  arrowLeft: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 11H7.83L13.42 5.41L12 4L4 12L12 20L13.41 18.59L7.83 13H20V11Z" fill="currentColor"/>
    </svg>
  ),
  arrowRight: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 4L10.59 5.41L16.17 11H4V13H16.17L10.59 18.59L12 20L20 12L12 4Z" fill="currentColor"/>
    </svg>
  ),
  database: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 3C7.58 3 4 4.79 4 7V17C4 19.21 7.58 21 12 21C16.42 21 20 19.21 20 17V7C20 4.79 16.42 3 12 3ZM12 5C15.87 5 18 6.5 18 7C18 7.5 15.87 9 12 9C8.13 9 6 7.5 6 7C6 6.5 8.13 5 12 5ZM18 14C18 14.5 15.87 16 12 16C8.13 16 6 14.5 6 14V11.2C7.85 12.3 11.15 12.3 13 11.2V13H15V11.2C16.15 11.9 17.5 12.4 18 12.8V14ZM12 14C8.13 14 6 12.5 6 12V9.2C7.85 10.3 11.15 10.3 13 9.2V11H15V9.2C16.15 9.9 17.5 10.4 18 10.8V12C18 12.5 15.87 14 12 14Z" fill="currentColor"/>
    </svg>
  ),
  blog: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19ZM17 12H7V10H17V12ZM17 8H7V6H17V8ZM14 16H7V14H14V16Z" fill="currentColor"/>
    </svg>
  )
}

// Navigation items with enhanced structure
const adminNavGroups: NavGroup[] = [
  {
    title: 'MAIN',
    items: [
      { label: 'Dashboard', href: '/admin/dashboard', icon: Icons.dashboard },
    ]
  },
  {
    title: 'SHIPMENTS',
    items: [
      { label: 'All Deliveries', href: '/admin/deliveries', icon: Icons.deliveries },
      { label: 'Create Delivery', href: '/admin/deliveries/create', icon: Icons.add, isNew: true },
      { label: 'Issues & Problems', href: '/admin/issues', icon: Icons.issues },
      { label: 'Live Tracking', href: '/admin/gps-tracking', icon: Icons.gps },
    ]
  },
  {
    title: 'MANAGEMENT',
    items: [
      { label: 'Customers', href: '/admin/customers', icon: Icons.customers },
      { label: 'Couriers', href: '/admin/couriers', icon: Icons.couriers },
      { label: 'Item Types', href: '/admin/items', icon: Icons.items },
      { label: 'Blog', href: '/admin/blog', icon: Icons.blog, children: [
        { label: 'Articles', href: '/admin/blog', icon: null },
        { label: 'Create Article', href: '/admin/blog/create', icon: null },
        { label: 'Categories', href: '/admin/blog/category', icon: null },
        { label: 'Tags', href: '/admin/blog/tag', icon: null },
        { label: 'Authors', href: '/admin/blog/author', icon: null },
        { label: 'Comments', href: '/admin/blog/comments', icon: null },
        { label: 'Media', href: '/admin/blog/media', icon: null },
        { label: 'Series', href: '/admin/blog/series', icon: null },
      ] },
    ]
  },
  {
    title: 'REPORTS',
    items: [
      { label: 'Courier Reports', href: '/admin/courier-reports', icon: Icons.reports },
      { label: 'Business Analytics', href: '/admin/reports', icon: Icons.reports },
    ]
  },
  {
    title: 'SYSTEM',
    items: [
      { label: 'Backup & Restore', href: '/admin/backup', icon: Icons.backup },
      { label: 'Audit Logs', href: '/admin/audit', icon: Icons.audit },
      { label: 'System Config', href: '/admin/config', icon: Icons.config },
    ]
  }
]

const superAdminNavGroups: NavGroup[] = [
  {
    title: 'MAIN',
    items: [
      { label: 'Dashboard', href: '/super-admin/dashboard', icon: Icons.dashboard },
    ]
  },
  {
    title: 'SYSTEM',
    items: [
      { label: 'User Management', href: '/super-admin/users', icon: Icons.users, badge: 5, badgeColor: 'danger' },
      { label: 'Audit Trail', href: '/super-admin/audit', icon: Icons.audit },
      { label: 'System Configuration', href: '/super-admin/config', icon: Icons.config },
      { label: 'Database Backup', href: '/super-admin/backup', icon: Icons.backup },
    ]
  },
  {
    title: 'ANALYTICS',
    items: [
      { label: 'System Health', href: '/super-admin/health', icon: Icons.database },
      { label: 'Performance', href: '/super-admin/performance', icon: Icons.reports },
    ]
  }
]

// Badge color mapping
const badgeColorClasses = {
  primary: 'bg-primary-500/20 text-primary-400',
  success: 'bg-green-500/20 text-green-400',
  warning: 'bg-yellow-500/20 text-yellow-400',
  danger: 'bg-red-500/20 text-red-400',
  info: 'bg-blue-500/20 text-blue-400'
}

export default function AdminSidebar({ role }: AdminSidebarProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { collapsed, toggleSidebar } = useSidebar()
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['MAIN', 'SHIPMENTS', 'MANAGEMENT', 'REPORTS', 'SYSTEM', 'ANALYTICS'])
  const [searchQuery, setSearchQuery] = useState('')
  
  // NEW: Track processed menu to prevent infinite loops and for optimistic UI
  const [processedMenus, setProcessedMenus] = useState<Set<string>>(new Set())
  
  // Get theme
  let theme = 'light'
  let toggleTheme = () => {}
  try {
    const themeContext = useTheme()
    theme = themeContext.theme
    toggleTheme = themeContext.toggleTheme
  } catch (e) {
    theme = 'light'
  }
  
  const isDark = theme === 'dark'
  
  // Fetch sidebar badge counts with SWR
  const { data: sidebarCounts, error, isLoading, mutate } = useSWR(
    '/api/admin/sidebar/counts',
    fetcher,
    {
      refreshInterval: 60000, // Polling every 60 seconds (reduced from 30s)
      revalidateOnFocus: false, // Disable revalidate on focus to prevent excessive calls
      dedupingInterval: 10000, // Increase deduping to reduce duplicate requests
      onError: (err) => {
        console.error('Error fetching sidebar counts:', err)
      }
    }
  )

  // Manual refresh handler
  const handleRefresh = useCallback(() => {
    mutate()
  }, [mutate])

  // Get counts with fallback
  const counts = sidebarCounts || { deliveries: 0, customers: 0, couriers: 0, issues: 0 }
  
  // NEW: Parse badge data from API response
  const badgeDataArray: BadgeData[] = Array.isArray(sidebarCounts) ? sidebarCounts : []
  
  // Create a map for quick lookup
  const badgeDataMap = new Map<string, BadgeData>()
  badgeDataArray.forEach(badge => {
    badgeDataMap.set(badge.menu, badge)
  })
  
  // Function to determine if badge should show
  // Show badge if: count > 0 AND (not yet processed OR latest_data_at > last_read_at)
  // Use optimistic UI: if menu is in processedMenus, immediately hide badge
  const shouldShowBadge = (menu: string): boolean => {
    // If this menu has been processed (user visited), immediately hide badge
    if (processedMenus.has(menu)) {
      return false
    }
    
    const badge = badgeDataMap.get(menu)
    if (!badge || badge.count <= 0) return false
    
    const latestDataAt = new Date(badge.latest_data_at)
    const lastReadAt = badge.last_read_at ? new Date(badge.last_read_at) : null
    
    // Show if never read OR if there's new data after last read
    if (!lastReadAt) return true
    return latestDataAt > lastReadAt
  }
  
  // Function to get badge count for display
  const getBadgeCount = (menu: string): number => {
    const badge = badgeDataMap.get(menu)
    return badge?.count || 0
  }
  
  // NEW: Function to mark menu as read (optimistic - doesn't wait for API)
  const markMenuAsRead = useCallback(async (menu: string) => {
    // Optimistically add to processedMenus immediately
    setProcessedMenus(prev => new Set(prev).add(menu))
    
    // Then sync with API in background (don't wait)
    try {
      await fetch('/api/admin/sidebar/badge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menu })
      })
      // Optionally refresh counts after marking as read
      // mutate() // Commented out to prevent excessive API calls
    } catch (error) {
      console.error('Error marking menu as read:', error)
    }
  }, [])
  
  // Get navigation items based on role
  const navGroups = useMemo(() => {
    const groups = role === 'SUPER_ADMIN' ? superAdminNavGroups : adminNavGroups
    
    // Apply badge counts - Using new API structure with timestamps
    return groups.map(group => ({
      ...group,
      items: group.items.map(item => {
        let badgeCount = item.badge
        let isLoadingBadge = isLoading
        
        // Determine which menu this item belongs to
        let menuKey: string | null = null
        if (item.href.includes('/deliveries')) {
          menuKey = 'deliveries'
        } else if (item.href.includes('/customers')) {
          menuKey = 'customers'
        } else if (item.href.includes('/couriers')) {
          menuKey = 'couriers'
        } else if (item.href.includes('/issues')) {
          menuKey = 'issues'
        }
        
        // Override with dynamic counts if available
        if (menuKey) {
          badgeCount = getBadgeCount(menuKey)
        }
        
        // Determine if should show badge using timestamp logic
        const showBadge = menuKey ? shouldShowBadge(menuKey) : false
        
        return { ...item, badge: badgeCount, isLoadingBadge, showBadge, menuKey }
      })
    }))
  }, [role, counts, isLoading, badgeDataArray, processedMenus])
  
  // Track menu clicks - mark as read when user clicks on a menu
  // Use optimistic update - immediately mark as processed, then sync with API
  useEffect(() => {
    if (!pathname || badgeDataArray.length === 0) {
      return
    }
    
    // Determine menu key from current pathname
    let menuKey: string | null = null
    if (pathname.includes('/deliveries')) {
      menuKey = 'deliveries'
    } else if (pathname.includes('/customers')) {
      menuKey = 'customers'
    } else if (pathname.includes('/couriers')) {
      menuKey = 'couriers'
    } else if (pathname.includes('/issues')) {
      menuKey = 'issues'
    }
    
    // If this menu hasn't been processed yet, process it now
    if (menuKey && !processedMenus.has(menuKey)) {
      setProcessedMenus(prev => new Set(prev).add(menuKey!))
      markMenuAsRead(menuKey)
    }
  }, [pathname, badgeDataArray.length])
  
  // Filter navigation based on search
  const filteredNavGroups = useMemo(() => {
    if (!searchQuery.trim()) return navGroups
    
    const query = searchQuery.toLowerCase()
    return navGroups
      .map(group => ({
        ...group,
        items: group.items.filter(item => 
          item.label.toLowerCase().includes(query)
        )
      }))
      .filter(group => group.items.length > 0)
  }, [navGroups, searchQuery])
  
  const toggleGroup = (groupTitle: string) => {
    setExpandedGroups(prev => 
      prev.includes(groupTitle) 
        ? prev.filter(g => g !== groupTitle)
        : [...prev, groupTitle]
    )
  }
  
  // Animation variants
  const sidebarVariants = {
    expanded: { width: 290 },
    collapsed: { width: 80 }
  }
  
  const itemVariants = {
    hover: { scale: 1.02, x: 2 },
    tap: { scale: 0.98 }
  }
  
  return (
    <motion.aside 
      initial={collapsed ? 'collapsed' : 'expanded'}
      animate={collapsed ? 'collapsed' : 'expanded'}
      variants={sidebarVariants}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className={`fixed left-0 top-0 h-full z-50 flex flex-col ${
        isDark 
          ? 'bg-gray-900 border-r border-gray-800' 
          : 'bg-white border-r border-gray-200'
      } shadow-2xl`}
    >
      {/* Header - Logo & Toggle */}
      <div className={`flex-shrink-0 h-20 flex items-center ${collapsed ? 'justify-center px-3' : 'justify-between px-5'} border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
        {collapsed ? (
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30"
          >
            <span className="text-white font-bold text-lg">KC</span>
          </motion.div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ rotate: 5 }}
                className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30"
              >
                <span className="text-white font-bold text-lg">KC</span>
              </motion.div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Kirim Cepat</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Admin Portal</p>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleSidebar}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                isDark 
                  ? 'hover:bg-gray-800 text-gray-400' 
                  : 'hover:bg-gray-100 text-gray-600'
              }`}
            >
              {Icons.arrowLeft}
            </motion.button>
          </>
        )}
      </div>
      

      
      {/* Search Bar - Fixed */}
      {!collapsed && (
        <div className="flex-shrink-0 px-4 py-3">
          <div className={`relative rounded-xl overflow-hidden transition-all duration-200 ${
            searchQuery 
              ? 'ring-2 ring-primary-500' 
              : isDark 
                ? 'bg-gray-800' 
                : 'bg-gray-100'
          }`}>
            <input
              type="text"
              placeholder="Search menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full py-2.5 pl-10 pr-4 text-sm outline-none ${
                isDark 
                  ? 'bg-gray-800 text-white placeholder-gray-500' 
                  : 'bg-gray-100 text-gray-900 placeholder-gray-500'
              }`}
            />
            <span className={`absolute left-3 top-2.5 ${
              searchQuery 
                ? 'text-primary-500' 
                : isDark ? 'text-gray-500' : 'text-gray-400'
            }`}>
              {Icons.search}
            </span>
          </div>
        </div>
      )}
      
      {/* Navigation - Scrollable Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 px-3">
        {filteredNavGroups.map((group) => (
          <div key={group.title} className="mb-5">
            {/* Group Header */}
            {!collapsed && (
              <motion.button
                whileHover={{ x: 2 }}
                onClick={() => toggleGroup(group.title)}
                className={`flex items-center justify-between w-full px-3 py-2 text-xs font-semibold tracking-wider ${
                  isDark ? 'text-gray-500' : 'text-gray-400'
                } hover:text-gray-700 dark:hover:text-gray-300 transition-colors`}
              >
                <span>{group.title}</span>
                <motion.div
                  animate={{ rotate: expandedGroups.includes(group.title) ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {Icons.chevronDown}
                </motion.div>
              </motion.button>
            )}
            
            {/* Group Items */}
            <AnimatePresence>
              {(expandedGroups.includes(group.title) || collapsed) && (
                <motion.ul 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className={`space-y-1 ${collapsed ? 'mt-2' : ''}`}
                >
                  {group.items.map((item, index) => {
                    const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                    
                    // Use showBadge from the processed item (calculated from timestamps)
                    const showBadge = item.showBadge !== undefined ? item.showBadge : false
                    
                    return (
                      <motion.li 
                        key={item.href}
                        variants={itemVariants}
                        whileHover="hover"
                        whileTap="tap"
                        custom={index}
                      >
                        <Link
                          href={item.href}
                          className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                            isActive
                              ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25'
                              : isDark
                                ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                          } ${collapsed ? 'justify-center' : ''}`}
                          title={collapsed ? item.label : undefined}
                        >
                          <span className={`transition-colors ${
                            isActive ? 'text-white' : isDark ? 'text-gray-400' : 'text-gray-500'
                          } group-hover:text-current`}>
                            {item.icon}
                          </span>
                          
                          {!collapsed && (
                            <>
                              <span className="flex-1 text-sm font-medium">{item.label}</span>
                              
                              {item.isNew && (
                                <span className="px-1.5 py-0.5 text-xs font-bold bg-green-500 text-white rounded">
                                  NEW
                                </span>
                              )}
                              
                              {item.badge !== undefined && (
                                <AnimatePresence mode="wait">
                                  {showBadge && (
                                    <motion.span
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.8 }}
                                      transition={{ duration: 0.2 }}
                                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                        isActive 
                                          ? 'bg-white/20 text-white' 
                                          : item.badgeColor 
                                            ? badgeColorClasses[item.badgeColor]
                                            : 'bg-primary-500/20 text-primary-400'
                                      }`}
                                    >
                                      {item.badge > 99 ? '99+' : item.badge}
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                              )}
                            </>
                          )}
                          
                          {collapsed && item.badge !== undefined && showBadge && (
                            <span className={`absolute top-1 right-1 w-2 h-2 rounded-full ${
                              item.badgeColor === 'danger' ? 'bg-red-500' : 'bg-primary-500'
                            }`} />
                          )}
                          
                          {collapsed && item.isNew && (
                            <span className="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full animate-ping" />
                          )}
                        </Link>
                      </motion.li>
                    )
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
      
      {/* Footer - Simplified - Logout & Quick Actions now in DashboardHeader */}
      <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 p-3">
        {/* Version Info */}
        {!collapsed && (
          <div className="text-center pb-2">
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Version 2.0.0
            </p>
          </div>
        )}
      </div>
      
      {/* Collapse button for collapsed state */}
      {collapsed && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleSidebar}
          className={`absolute -right-3 top-20 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${
            isDark 
              ? 'bg-gray-800 border border-gray-700 hover:bg-gray-700 text-gray-400' 
              : 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-600'
          } shadow-lg`}
        >
          {Icons.arrowRight}
        </motion.button>
      )}
    </motion.aside>
  )
}