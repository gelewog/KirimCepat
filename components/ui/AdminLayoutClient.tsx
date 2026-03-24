'use client'

import { SidebarProvider, useSidebar } from './SidebarContext'
import AdminSidebar from './AdminSidebar'
import DashboardHeader from './DashboardHeader'
import AdminBreadcrumb from './AdminBreadcrumb'
import { RoleType } from '@/types'

interface AdminLayoutClientProps {
  children: React.ReactNode
  role: RoleType
}

function AdminLayoutContent({ children, role }: AdminLayoutClientProps) {
  const { collapsed } = useSidebar()
  
  const headerMargin = collapsed ? 'ml-20' : 'ml-72'
  const contentMargin = collapsed ? 'ml-20' : 'ml-72'
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <AdminSidebar role={role} />
      <DashboardHeader sidebarCollapsed={collapsed} />
      <div className={`${contentMargin} transition-all duration-300`}>
        <main className="mt-20 p-6">
          <AdminBreadcrumb />
          {children}
        </main>
      </div>
    </div>
  )
}

export default function AdminLayoutClient({ children, role }: AdminLayoutClientProps) {
  return (
    <SidebarProvider>
      <AdminLayoutContent role={role}>
        {children}
      </AdminLayoutContent>
    </SidebarProvider>
  )
}
