import { DeliveryStatus } from '@prisma/client'

interface StatusBadgeProps {
  status: DeliveryStatus | string
  size?: 'sm' | 'md' | 'lg'
}

const statusConfig: Record<string, { label: string; className: string }> = {
  MENUNGGU: { label: 'Menunggu', className: 'bg-gray-500' },
  DITUGASKAN: { label: 'Ditugaskan', className: 'bg-blue-500' },
  DITERIMA: { label: 'Diterima', className: 'bg-purple-500' },
  DALAM_PERJALANAN: { label: 'Dalam Perjalanan', className: 'bg-yellow-500' },
  TERKIRIM: { label: 'Terkirim', className: 'bg-green-500' },
  GAGAL: { label: 'Gagal', className: 'bg-red-500' },
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: 'bg-gray-400' }

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full text-white ${config.className} ${sizeClasses[size]}`}
    >
      {config.label}
    </span>
  )
}
