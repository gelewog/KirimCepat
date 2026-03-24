import { ReactNode } from 'react'

export default function ReportsLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="p-6">
      {children}
    </div>
  )
}
