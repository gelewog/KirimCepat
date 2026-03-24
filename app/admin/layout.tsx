import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AdminLayoutClient from '@/components/ui/AdminLayoutClient'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  if (!session.user) {
    redirect('/login')
  }

  const userRole = session.user.role

  if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
    redirect('/unauthorized')
  }

  return (
    <AdminLayoutClient role={userRole as 'ADMIN' | 'SUPER_ADMIN'}>
      {children}
    </AdminLayoutClient>
  )
}
