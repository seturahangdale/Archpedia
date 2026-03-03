'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminAuthModal } from '@/components/admin-auth-modal'

export default function LoginPage() {
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f8fafc' }}>
      <div style={{ background: '#fff', padding: 40, borderRadius: 24, boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', width: '100%', maxWidth: 400, textAlign: 'center' }}>
        <h1 className="heading-3 mb-6">Welcome Back</h1>

        <div className="space-y-4">
          <button
            className="w-full bg-primary text-white py-4 rounded-xl heading-4 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
            onClick={() => setIsModalOpen(true)}
          >
            Login as Admin
          </button>

          <button
            className="w-full bg-white text-neutral-600 border border-neutral-200 py-4 rounded-xl heading-4 hover:bg-neutral-50 active:scale-95 transition-all"
            onClick={() => router.push('/')}
          >
            Continue as User
          </button>
        </div>

        <p className="mt-8 text-xs text-neutral-400">
          Secure Access for Indian ArchPedia Staff Only
        </p>
      </div>

      <AdminAuthModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  )
}
