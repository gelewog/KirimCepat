'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ItemType, 
  ItemFormData, 
  VehicleType, 
  INITIAL_FORM_DATA 
} from '@/types/item'
import { useItems } from '@/hooks/useItems'
import {
  ItemsStats,
  ItemsFilters,
  ItemsTable,
  ItemFormModal,
  ItemDetailModal,
  ItemDeleteModal,
} from '@/components/admin/items'

export default function ItemsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterVehicle, setFilterVehicle] = useState<VehicleType | 'all'>('all')
  const [showInactive, setShowInactive] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editingItem, setEditingItem] = useState<ItemType | null>(null)
  const [selectedItem, setSelectedItem] = useState<ItemType | null>(null)
  const [formData, setFormData] = useState<ItemFormData>(INITIAL_FORM_DATA)

  const { items, stats, loading, refetch, refetchStats, createItem, updateItem, deleteItem, toggleActive } = useItems({
    search,
    category: filterCategory,
    vehicle: filterVehicle,
    showInactive,
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const url = editingItem ? `/api/items/${editingItem.id}` : '/api/items'
    const method = editingItem ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setShowModal(false)
        setEditingItem(null)
        resetForm()
        refetch()
        refetchStats()
      } else {
        const data = await res.json()
        alert(data.error || 'Terjadi kesalahan')
      }
    } catch (error) {
      console.error('Error saving item:', error)
    }
  }

  const handleEdit = (item: ItemType) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      description: item.description || '',
      category: item.category,
      basePrice: item.basePrice,
      weightMultiplier: item.weightMultiplier,
      isFragile: item.isFragile,
      requiresSpecialHandling: item.requiresSpecialHandling,
      allowedVehicles: item.allowedVehicles,
      minWeight: item.minWeight,
      maxWeight: item.maxWeight,
      handlingInstructions: item.handlingInstructions || '',
      sampleImage: item.sampleImage || '',
    })
    setShowModal(true)
  }

  const handleViewDetail = (item: ItemType) => {
    setSelectedItem(item)
    setShowDetailModal(true)
  }

  const handleToggleActive = async (item: ItemType) => {
    try {
      const res = await fetch(`/api/items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !item.isActive }),
      })

      if (res.ok) {
        refetch()
        refetchStats()
      }
    } catch (error) {
      console.error('Error toggling item:', error)
    }
  }

  const handleDelete = async () => {
    if (!selectedItem) return
    try {
      const res = await fetch(`/api/items/${selectedItem.id}`, { method: 'DELETE' })
      if (res.ok) {
        setShowDeleteConfirm(false)
        setSelectedItem(null)
        refetch()
        refetchStats()
      } else {
        const data = await res.json()
        alert(data.error || 'Terjadi kesalahan')
      }
    } catch (error) {
      console.error('Error deleting item:', error)
    }
  }

  const resetForm = () => {
    setFormData(INITIAL_FORM_DATA)
  }

  const openAddModal = () => {
    resetForm()
    setEditingItem(null)
    setShowModal(true)
  }

  const openDeleteConfirm = (item: ItemType) => {
    setSelectedItem(item)
    setShowDeleteConfirm(true)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 
            border-indigo-200 border-t-indigo-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 bg-indigo-600 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 p-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <motion.h1 
            initial={{ x: -20 }}
            animate={{ x: 0 }}
            className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
              to-purple-600 bg-clip-text text-transparent"
          >
            Manajemen Jenis Barang
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Kelola master data jenis barang untuk pengiriman
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openAddModal}
            className="flex items-center space-x-2 px-4 py-2 
              bg-gradient-to-r from-indigo-600 to-purple-600 
              text-white rounded-xl transition-all shadow-lg 
              hover:shadow-xl"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" 
                strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Tambah Jenis Barang</span>
          </motion.button>
        </div>
      </div>

      {/* Statistics Cards */}
      <ItemsStats stats={stats} />

      {/* Filters */}
      <ItemsFilters
        search={search}
        filterCategory={filterCategory}
        filterVehicle={filterVehicle}
        showInactive={showInactive}
        itemCount={items.length}
        onSearchChange={setSearch}
        onCategoryChange={setFilterCategory}
        onVehicleChange={setFilterVehicle}
        onShowInactiveChange={setShowInactive}
      />

      {/* Items Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
      >
        <ItemsTable
          items={items}
          loading={loading}
          onEdit={handleEdit}
          onViewDetail={handleViewDetail}
          onToggleActive={handleToggleActive}
          onDelete={openDeleteConfirm}
        />
      </motion.div>

      {/* Add/Edit Modal */}
      <ItemFormModal
        isOpen={showModal}
        editingItem={editingItem}
        formData={formData}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
        onFormDataChange={setFormData}
      />

      {/* Detail Modal */}
      <ItemDetailModal
        isOpen={showDetailModal}
        item={selectedItem}
        onClose={() => {
          setShowDetailModal(false)
          setSelectedItem(null)
        }}
      />

      {/* Delete Confirmation Modal */}
      <ItemDeleteModal
        isOpen={showDeleteConfirm}
        item={selectedItem}
        onClose={() => {
          setShowDeleteConfirm(false)
          setSelectedItem(null)
        }}
        onConfirm={handleDelete}
      />
    </motion.div>
  )
}
