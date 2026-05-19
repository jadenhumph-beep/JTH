'use client'

import { useState } from 'react'

export default function ExportPage() {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    department: '',
    status: 'all',
  })
  const [loading, setLoading] = useState<'detailed' | 'summary' | null>(null)
  const [error, setError] = useState('')

  function set(field: string, value: string) {
    setFilters((f) => ({ ...f, [field]: value }))
  }

  async function downloadCSV(type: 'detailed' | 'summary') {
    setLoading(type)
    setError('')
    const params = new URLSearchParams()
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
    if (filters.dateTo) params.set('dateTo', filters.dateTo)
    if (filters.department) params.set('department', filters.department)
    if (filters.status && filters.status !== 'all') params.set('status', filters.status)

    const res = await fetch(`/api/export/${type}?${params.toString()}`)
    setLoading(null)

    if (!res.ok) {
      setError('Export failed. Please try again.')
      return
    }

    const blob = await res.blob()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `jth_${type}_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Export</h1>
        <p className="page-subtitle">
          Download CSV files for KPI analysis, payroll prep, and reporting
        </p>
      </div>

      <div className="card max-w-2xl mb-6">
        <div className="card-header">
          <h2 className="text-sm font-semibold">Export Filters</h2>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Date From</label>
              <input
                type="date"
                className="form-input"
                value={filters.dateFrom}
                onChange={(e) => set('dateFrom', e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Date To</label>
              <input
                type="date"
                className="form-input"
                value={filters.dateTo}
                onChange={(e) => set('dateTo', e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Department</label>
              <input
                type="text"
                className="form-input"
                value={filters.department}
                onChange={(e) => set('department', e.target.value)}
                placeholder="e.g. Engineering"
              />
            </div>
            <div>
              <label className="form-label">Entry Status</label>
              <select
                className="form-select"
                value={filters.status}
                onChange={(e) => set('status', e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="APPROVED">Approved only</option>
                <option value="SUBMITTED">Pending only</option>
                <option value="REJECTED">Rejected only</option>
              </select>
            </div>
          </div>
          {error && <p className="form-error">{error}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-2xl mb-8">
        <div className="card">
          <div className="card-body">
            <h3 className="font-semibold text-gray-800 mb-1">Detailed Export</h3>
            <p className="text-xs text-gray-500 mb-4">
              One row per time entry. Includes all fields: employee info, dates, hours,
              project codes, and approval metadata. Suitable for per-entry analysis.
            </p>
            <button
              className="btn-primary w-full justify-center"
              onClick={() => downloadCSV('detailed')}
              disabled={loading !== null}
            >
              {loading === 'detailed' ? 'Generating…' : '⬇ Download Detailed CSV'}
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <h3 className="font-semibold text-gray-800 mb-1">KPI Summary Export</h3>
            <p className="text-xs text-gray-500 mb-4">
              One row per employee per week. Includes totals, days worked, average
              hours/day, and entry counts by status. Suitable for trend analysis.
            </p>
            <button
              className="btn-primary w-full justify-center"
              onClick={() => downloadCSV('summary')}
              disabled={loading !== null}
            >
              {loading === 'summary' ? 'Generating…' : '⬇ Download Summary CSV'}
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 bg-gray-50 rounded border border-gray-200 max-w-2xl">
        <h3 className="text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wide">
          Export Schema Reference
        </h3>
        <p className="text-xs font-medium text-gray-600 mb-1">Detailed CSV columns:</p>
        <code className="text-xs text-gray-500 block leading-6 mb-3">
          export_generated_at · employee_id · employee_code · employee_name · department ·
          job_title · manager_name · employment_status · pay_type · work_date ·
          week_start_date · month · year · day_of_week · clock_in · clock_out ·
          break_minutes · total_hours · regular_hours · overtime_hours · project_code ·
          task_category · entry_status · notes · approved_by · approved_at ·
          entry_created_at · entry_updated_at
        </code>
        <p className="text-xs font-medium text-gray-600 mb-1">Summary CSV columns:</p>
        <code className="text-xs text-gray-500 block leading-6">
          export_generated_at · employee_id · employee_code · employee_name · department ·
          period_start · period_end · total_hours · regular_hours · overtime_hours ·
          days_worked · average_hours_per_day · approved_entries · rejected_entries ·
          pending_entries
        </code>
      </div>
    </div>
  )
}
