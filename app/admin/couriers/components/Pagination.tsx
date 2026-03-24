'use client'

import { useState } from 'react'

interface PaginationProps {
  page: number
  totalPages: number
  totalCount: number
  itemsPerPage: number
  onPageChange: (page: number) => void
  onItemsPerPageChange: (value: number) => void
  onJumpToPage: (page: number) => void
}

export function Pagination({
  page,
  totalPages,
  totalCount,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onJumpToPage,
}: PaginationProps) {
  const [jumpValue, setJumpValue] = useState('')
  
  const handleJump = () => {
    const pageNum = parseInt(jumpValue)
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onJumpToPage(pageNum)
      setJumpValue('')
    }
  }
  
  const handleJumpInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setJumpValue(e.target.value)
  }
  
  const handleJumpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleJump()
    }
  }
  
  const isValidJump = jumpValue && !isNaN(parseInt(jumpValue)) && parseInt(jumpValue) >= 1 && parseInt(jumpValue) <= totalPages

  return (
    <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Items per page selector */}
        <div className="flex items-center space-x-2">
          <label htmlFor="items-per-page" className="text-sm text-gray-500">
            Tampil:
          </label>
          <select
            id="items-per-page"
            value={itemsPerPage}
            onChange={(e) => {
              onItemsPerPageChange(Number(e.target.value))
              onPageChange(1)
            }}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            aria-label="Jumlah data per halaman"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span className="text-sm text-gray-500">data</span>
        </div>

        {/* Page info */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">
            Halaman {page} dari {totalPages} ({totalCount} data)
          </span>

          {/* Jump to page input */}
          <div className="flex items-center space-x-2">
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpValue}
              onChange={handleJumpInputChange}
              onKeyDown={handleJumpKeyDown}
              placeholder="Lompat"
              className="w-20 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              aria-label="Lompat ke halaman"
            />
            <button
              onClick={handleJump}
              disabled={!isValidJump}
              className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
              aria-label="Lompat ke halaman yang dipilih"
            >
              Go
            </button>
          </div>
        </div>

        {/* Pagination buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page === 1}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            aria-label="Halaman sebelumnya"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* First page */}
          {page > 3 && (
            <>
              <button
                onClick={() => onPageChange(1)}
                className="w-10 h-10 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                aria-label="Halaman pertama"
              >
                1
              </button>
              {page > 4 && <span className="text-gray-400">...</span>}
            </>
          )}

          {/* Visible pages */}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(p => p >= page - 2 && p <= page + 2)
            .map((p) => (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={`w-10 h-10 rounded-lg transition-colors ${
                  page === p
                    ? 'bg-indigo-600 text-white'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
                aria-label={`Halaman ${p}`}
                aria-current={page === p ? 'page' : undefined}
              >
                {p}
              </button>
            ))}

          {/* Last page */}
          {page < totalPages - 2 && (
            <>
              {page < totalPages - 3 && <span className="text-gray-400">...</span>}
              <button
                onClick={() => onPageChange(totalPages)}
                className="w-10 h-10 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                aria-label="Halaman terakhir"
              >
                {totalPages}
              </button>
            </>
          )}

          <button
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            aria-label="Halaman berikutnya"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
