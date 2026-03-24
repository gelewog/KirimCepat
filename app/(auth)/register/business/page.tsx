'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function RegisterBusinessPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to unified auth page with business register mode
    router.push('/auth?mode=register&role=business')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Mengalihkan ke halaman registrasi bisnis...</p>
      </div>
    </div>
  )
}
