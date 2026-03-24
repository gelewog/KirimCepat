import { useState, useEffect, useCallback } from 'react'
import { ItemType, ItemStats, ItemFormData } from '@/types/item'

interface UseItemsOptions {
  search: string
  category: string
  vehicle: string
  showInactive: boolean
}

export function useItems(options: UseItemsOptions) {
  const [items, setItems] = useState<ItemType[]>([])
  const [stats, setStats] = useState<ItemStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { search, category, vehicle, showInactive } = options

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        search,
        category,
        vehicle,
        showInactive: showInactive.toString()
      })
      const res = await fetch(`/api/items?${params}`)
      const data = await res.json()
      if (res.ok) {
        setItems(data.items || [])
      } else {
        setError(data.error || 'Gagal mengambil data')
      }
    } catch (error) {
      console.error('Error fetching items:', error)
      setError('Terjadi kesalahan saat mengambil data')
    } finally {
      setLoading(false)
    }
  }, [search, category, vehicle, showInactive])

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/items/stats')
      const data = await res.json()
      if (res.ok) {
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [])

  const createItem = useCallback(async (data: ItemFormData) => {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return res
  }, [])

  const updateItem = useCallback(async (id: number, data: Partial<ItemFormData & { isActive: boolean }>) => {
    const res = await fetch(`/api/items/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return res
  }, [])

  const deleteItem = useCallback(async (id: number) => {
    const res = await fetch(`/api/items/${id}`, { method: 'DELETE' })
    return res
  }, [])

  const toggleActive = useCallback(async (item: ItemType) => {
    const res = await fetch(`/api/items/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !item.isActive }),
    })
    return res
  }, [])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return {
    items,
    stats,
    loading,
    error,
    refetch: fetchItems,
    refetchStats: fetchStats,
    createItem,
    updateItem,
    deleteItem,
    toggleActive,
  }
}
