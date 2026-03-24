'use client'

import { Package, Plus, Minus, Copy, Trash2 } from 'lucide-react'
import { Item } from './types'
import { CATEGORIES } from './types'

interface ItemListProps {
  items: Item[]
  onAddItem: () => void
  onUpdateItem: (id: string, field: keyof Item, value: any) => void
  onRemoveItem: (id: string) => void
  onDuplicateItem: (id: string) => void
  totalWeight: number
  totalItems: number
}

export function ItemList({ 
  items, 
  onAddItem, 
  onUpdateItem, 
  onRemoveItem, 
  onDuplicateItem,
  totalWeight,
  totalItems
}: ItemListProps) {
  return (
    <div className="space-y-6">
      {/* Items List */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">3</span>
          Daftar Barang
        </h3>

        {items.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-4">Belum ada barang</p>
            <button
              onClick={onAddItem}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm"
            >
              <Plus className="w-4 h-4" />
              Tambah Barang
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4"
              >
                {/* Item Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {item.name || 'Barang baru'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onDuplicateItem(item.id)}
                      className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                      title="Duplikat"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Item Form */}
                <div className="space-y-3">
                  {/* Name & Category */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-xs text-gray-500 mb-1">Nama Barang</label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => onUpdateItem(item.id, 'name', e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                        placeholder="Contoh: Smartphone"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Kategori</label>
                      <select
                        value={item.category}
                        onChange={(e) => onUpdateItem(item.id, 'category', e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Quantity & Weight */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Jumlah</label>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onUpdateItem(item.id, 'quantity', Math.max(1, item.quantity - 1))}
                          className="p-1 bg-gray-100 dark:bg-gray-700 rounded"
                          type="button"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => onUpdateItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full px-2 py-1 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                        />
                        <button
                          onClick={() => onUpdateItem(item.id, 'quantity', item.quantity + 1)}
                          className="p-1 bg-gray-100 dark:bg-gray-700 rounded"
                          type="button"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Berat (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={item.weight}
                        onChange={(e) => onUpdateItem(item.id, 'weight', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                        placeholder="0.5"
                      />
                    </div>
                  </div>

                  {/* Dimensions (optional) */}
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Dimensi (cm, opsional)</label>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        placeholder="P"
                        value={item.length || ''}
                        onChange={(e) => onUpdateItem(item.id, 'length', parseFloat(e.target.value))}
                        className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                      />
                      <input
                        type="number"
                        placeholder="L"
                        value={item.width || ''}
                        onChange={(e) => onUpdateItem(item.id, 'width', parseFloat(e.target.value))}
                        className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                      />
                      <input
                        type="number"
                        placeholder="T"
                        value={item.height || ''}
                        onChange={(e) => onUpdateItem(item.id, 'height', parseFloat(e.target.value))}
                        className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  {/* Special Handling */}
                  <div className="flex flex-wrap gap-2">
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={item.isFragile}
                        onChange={(e) => onUpdateItem(item.id, 'isFragile', e.target.checked)}
                        className="w-3 h-3"
                      />
                      <span className="text-xs">Rapuh</span>
                    </label>
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={item.isDangerous}
                        onChange={(e) => onUpdateItem(item.id, 'isDangerous', e.target.checked)}
                        className="w-3 h-3"
                      />
                      <span className="text-xs">Berbahaya</span>
                    </label>
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={item.isPerishable}
                        onChange={(e) => onUpdateItem(item.id, 'isPerishable', e.target.checked)}
                        className="w-3 h-3"
                      />
                      <span className="text-xs">Mudah Rusak</span>
                    </label>
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={item.requiresCooling}
                        onChange={(e) => onUpdateItem(item.id, 'requiresCooling', e.target.checked)}
                        className="w-3 h-3"
                      />
                      <span className="text-xs">Butuh Pendingin</span>
                    </label>
                  </div>

                  {/* Value */}
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Nilai Barang (untuk asuransi)</label>
                    <input
                      type="number"
                      value={item.value || ''}
                      onChange={(e) => onUpdateItem(item.id, 'value', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                      placeholder="Rp"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Deskripsi (opsional)</label>
                    <textarea
                      value={item.description || ''}
                      onChange={(e) => onUpdateItem(item.id, 'description', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
                      placeholder="Deskripsi tambahan..."
                    />
                  </div>
                </div>
              </div>
            ))}

            {/* Add Item Button */}
            <button
              onClick={onAddItem}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Tambah Barang Lagi
            </button>
          </div>
        )}
      </div>

      {/* Summary */}
      {items.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Barang:</span>
            <span className="font-semibold text-gray-900 dark:text-white">{totalItems} item</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Berat:</span>
            <span className="font-semibold text-gray-900 dark:text-white">{totalWeight.toFixed(1)} kg</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default ItemList
