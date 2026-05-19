'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

export default function NewTimesheetPage() {
  const router = useRouter()
  const today = format(new Date(), 'yyyy-MM-dd')
  const [form, setForm] = useState({
    workDate: today,
    clockIn: '',
    clockOut: '',
    breakMinutes: '0',
    projectCode: '',
    taskCategory: '',
    notes: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => {
      const n = { ...e }
      delete n[field]
      return n
    })
  }

  async function handleSubmit(asDraft: boolean) {
    if (!form.clockIn || !form.clockOut) {
      setErrors((e) => ({
        ...e,
        ...(!form.clockIn ? { clockIn: 'Clock-in time is required' } : {}),
        ...(!form.clockOut ? { clockOut: 'Clock-out time is required' } : {}),
      }))
      return
    }

    setLoading(true)
    setServerError('')

    const payload = {
      workDate: form.workDate,
      clockIn: `${form.workDate}T${form.clockIn}:00`,
      clockOut: `${form.workDate}T${form.clockOut}:00`,
      breakMinutes: parseInt(form.breakMinutes, 10),
      projectCode: form.projectCode,
      taskCategory: form.taskCategory,
      notes: form.notes,
      draft: asDraft,
    }

    const res = await fetch('/api/timesheets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      if (data.errors) setErrors(data.errors)
      else setServerError(data.error ?? 'Something went wrong.')
      return
    }

    router.push('/timesheets')
  }

  const taskCategories = [
    '',
    'General',
    'Client Work',
    'Internal',
    'Training',
    'Admin',
    'Support',
    'Meetings',
  ]

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">New Time Entry</h1>
        <p className="page-subtitle">Save as draft to edit later, or submit for approval</p>
      </div>

      <div className="card max-w-2xl">
        <div className="card-body space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Work Date *</label>
              <input
                type="date"
                className="form-input"
                value={form.workDate}
                onChange={(e) => set('workDate', e.target.value)}
              />
              {errors.workDate && <p className="form-error">{errors.workDate}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Clock In *</label>
              <input
                type="time"
                className="form-input"
                value={form.clockIn}
                onChange={(e) => set('clockIn', e.target.value)}
              />
              {errors.clockIn && <p className="form-error">{errors.clockIn}</p>}
            </div>
            <div>
              <label className="form-label">Clock Out *</label>
              <input
                type="time"
                className="form-input"
                value={form.clockOut}
                onChange={(e) => set('clockOut', e.target.value)}
              />
              {errors.clockOut && <p className="form-error">{errors.clockOut}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Break (minutes)</label>
              <input
                type="number"
                className="form-input"
                value={form.breakMinutes}
                min={0}
                max={480}
                onChange={(e) => set('breakMinutes', e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Task Category</label>
              <select
                className="form-select"
                value={form.taskCategory}
                onChange={(e) => set('taskCategory', e.target.value)}
              >
                {taskCategories.map((c) => (
                  <option key={c} value={c}>
                    {c || 'Select…'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Project Code</label>
            <input
              type="text"
              className="form-input"
              value={form.projectCode}
              placeholder="e.g. PROJ-001"
              maxLength={50}
              onChange={(e) => set('projectCode', e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">Notes</label>
            <textarea
              className="form-input h-20 resize-none"
              value={form.notes}
              maxLength={500}
              placeholder="Optional notes…"
              onChange={(e) => set('notes', e.target.value)}
            />
          </div>

          {serverError && <p className="form-error">{serverError}</p>}

          <div className="flex gap-3 pt-2">
            <button
              className="btn-secondary"
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={loading}
            >
              Save as Draft
            </button>
            <button
              className="btn-primary"
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={loading}
            >
              {loading ? 'Saving…' : 'Submit for Approval'}
            </button>
            <button
              className="btn-secondary ml-auto"
              type="button"
              onClick={() => router.back()}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
