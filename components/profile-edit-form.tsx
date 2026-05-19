'use client'

import { useState } from 'react'

type Props = {
  employeeId: string
  phone: string
  address: string
  emergencyContact: string
}

export default function ProfileEditForm({ employeeId, phone, address, emergencyContact }: Props) {
  const [form, setForm] = useState({ phone, address, emergencyContact })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    setSaved(false)
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    const res = await fetch(`/api/employees/${employeeId}/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Could not save changes.')
    } else {
      setSaved(true)
    }
  }

  return (
    <div className="card">
      <div className="card-header"><h2 className="text-sm font-semibold">Self-Service Fields</h2></div>
      <div className="card-body space-y-4">
        <div>
          <label className="form-label">Phone</label>
          <input type="tel" className="form-input" value={form.phone} onChange={(e) => set('phone', e.target.value)} maxLength={20} />
        </div>
        <div>
          <label className="form-label">Address</label>
          <textarea className="form-input h-16 resize-none" value={form.address} onChange={(e) => set('address', e.target.value)} maxLength={200} />
        </div>
        <div>
          <label className="form-label">Emergency Contact</label>
          <input type="text" className="form-input" value={form.emergencyContact} onChange={(e) => set('emergencyContact', e.target.value)} maxLength={200} placeholder="Name, relationship, phone" />
        </div>
        {error && <p className="form-error">{error}</p>}
        {saved && <p className="text-xs text-green-600">Changes saved.</p>}
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
