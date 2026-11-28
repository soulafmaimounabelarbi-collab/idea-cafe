import { useState } from 'react'
import { announcementsAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Button from '../common/Button'
import toast from 'react-hot-toast'
import { Megaphone } from 'lucide-react'

export default function AnnouncementForm({ onSuccess }) {
  const { profile } = useAuth()
  const [form, setForm]     = useState({ title: '', content: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await announcementsAPI.create({ ...form, created_by: profile.id })
      toast.success('📢 تم نشر الإعلان بنجاح')
      setForm({ title: '', content: '' })
      onSuccess?.()
    } catch {
      toast.error('فشل نشر الإعلان')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
          <Megaphone size={20} className="text-brand-600" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">إعلان جديد</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1.5">العنوان *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            placeholder="عنوان الإعلان..."
            className="input-base"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1.5">المحتوى *</label>
          <textarea
            required
            rows={5}
            value={form.content}
            onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
            placeholder="نص الإعلان التفصيلي..."
            className="input-base resize-none"
          />
        </div>

        <Button type="submit" loading={loading} className="w-full">
          <Megaphone size={16} />
          نشر الإعلان
        </Button>
      </form>
    </div>
  )
}
