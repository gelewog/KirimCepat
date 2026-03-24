'use client'

import { useEffect, useState } from 'react'
import { DonutChart, BarChart, LineChart } from '@/components/ui/Charts'

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCouriers: 0,
    totalAdmins: 0,
    totalDeliveries: 0,
    activeDeliveries: 0,
    failedDeliveries: 0,
    waiting: 0,
    assigned: 0,
    accepted: 0,
    inProgress: 0,
    completed: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [usersRes, deliveriesRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/deliveries'),
      ])

      const users = await usersRes.json()
      const deliveries = await deliveriesRes.json()

      if (usersRes.ok && deliveriesRes.ok) {
        setStats({
          totalUsers: users.length,
          totalCouriers: users.filter((u: any) => u.role === 'COURIER').length,
          totalAdmins: users.filter((u: any) => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length,
          totalDeliveries: deliveries.length,
          activeDeliveries: deliveries.filter((d: any) => 
            ['DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN'].includes(d.status)
          ).length,
          failedDeliveries: deliveries.filter((d: any) => d.status === 'GAGAL').length,
          waiting: deliveries.filter((d: any) => d.status === 'MENUNGGU').length,
          assigned: deliveries.filter((d: any) => d.status === 'DITUGASKAN').length,
          accepted: deliveries.filter((d: any) => d.status === 'DITERIMA').length,
          inProgress: deliveries.filter((d: any) => d.status === 'DALAM_PERJALANAN').length,
          completed: deliveries.filter((d: any) => d.status === 'TERKIRIM').length,
        })
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Memuat...</div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Sistem</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total User</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalUsers}</p>
            </div>
            <div className="text-4xl">👥</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Kurir</p>
              <p className="text-3xl font-bold text-blue-600">{stats.totalCouriers}</p>
            </div>
            <div className="text-4xl">🚴</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Admin</p>
              <p className="text-3xl font-bold text-purple-600">{stats.totalAdmins}</p>
            </div>
            <div className="text-4xl">👨‍💼</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Pengiriman</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalDeliveries}</p>
            </div>
            <div className="text-4xl">📦</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pengiriman Aktif</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.activeDeliveries}</p>
            </div>
            <div className="text-4xl">🚚</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pengiriman Gagal</p>
              <p className="text-3xl font-bold text-red-600">{stats.failedDeliveries}</p>
            </div>
            <div className="text-4xl">❌</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <DonutChart 
            title="Status Pengiriman"
            data={[
              { label: 'Menunggu', value: stats.waiting, color: '#6b7280' },
              { label: 'Ditugaskan', value: stats.assigned, color: '#3b82f6' },
              { label: 'Diterima', value: stats.accepted, color: '#8b5cf6' },
              { label: 'Dalam Perjalanan', value: stats.inProgress, color: '#f59e0b' },
              { label: 'Terkirim', value: stats.completed, color: '#10b981' },
              { label: 'Gagal', value: stats.failedDeliveries, color: '#ef4444' },
            ]}
          />
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <BarChart
            title="User per Role"
            data={[
              { label: 'Kurir', value: stats.totalCouriers, color: '#3b82f6' },
              { label: 'Admin', value: stats.totalAdmins, color: '#8b5cf6' },
              { label: 'User', value: stats.totalUsers - stats.totalCouriers - stats.totalAdmins, color: '#10b981' },
            ]}
          />
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <LineChart
            title="Tren Pengiriman (7 Hari Terakhir)"
            data={[
              { label: 'Sen', value: Math.floor(Math.random() * 15) + 5 },
              { label: 'Sel', value: Math.floor(Math.random() * 15) + 5 },
              { label: 'Rab', value: Math.floor(Math.random() * 15) + 5 },
              { label: 'Kam', value: Math.floor(Math.random() * 15) + 5 },
              { label: 'Jum', value: Math.floor(Math.random() * 15) + 5 },
              { label: 'Sab', value: Math.floor(Math.random() * 15) + 5 },
              { label: 'Min', value: Math.floor(Math.random() * 15) + 5 },
            ]}
          />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Akses Cepat</h2>
          <div className="space-y-3">
            <a
              href="/super-admin/users"
              className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">👥</span>
                <div>
                  <p className="font-medium text-gray-800">Manajemen User</p>
                  <p className="text-sm text-gray-500">Kelola admin dan kurir</p>
                </div>
              </div>
            </a>

            <a
              href="/super-admin/audit"
              className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">📋</span>
                <div>
                  <p className="font-medium text-gray-800">Audit Log</p>
                  <p className="text-sm text-gray-500">Lihat aktivitas sistem</p>
                </div>
              </div>
            </a>

            <a
              href="/admin/deliveries"
              className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">📦</span>
                <div>
                  <p className="font-medium text-gray-800">Monitoring Pengiriman</p>
                  <p className="text-sm text-gray-500">Lihat semua pengiriman</p>
                </div>
              </div>
            </a>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Informasi Sistem</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Versi Aplikasi</span>
              <span className="font-medium text-gray-800">1.0.0</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Stack Teknologi</span>
              <span className="font-medium text-gray-800">Next.js + Prisma</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Database</span>
              <span className="font-medium text-gray-800">MySQL</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Role Anda</span>
              <span className="font-medium text-green-600">SUPER ADMIN</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
