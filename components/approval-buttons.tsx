'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ApprovalButtons({ entryId }: { entryId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)
  const [error, setError] = useState('')

  async function action(type: 'approve' | 'reject') {
    setLoading(type)
    setError('')
    const res = await fetch(`/api/timesheets/${entryId}/${type}`, { method: 'POST' })
    setLoading(null)
    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Action failed.')
      return
    }
    router.push('/admin/timesheets')
    router.refresh()
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">Review and approve or reject this time entry.</p>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button className="btn-success" onClick={() => action('approve')} disabled={loading !== null}>
          {loading === 'approve' ? 'Approving…' : '✓ Approve'}
        </button>
        <button className="btn-danger" onClick={() => action('reject')} disabled={loading !== null}>
          {loading === 'reject' ? 'Rejecting…' : '✕ Reject'}
        </button>
      </div>
    </div>
  )
}
