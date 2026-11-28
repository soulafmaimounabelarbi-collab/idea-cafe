import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import Button from '../common/Button'
import Loader from '../common/Loader'
import Modal from '../common/Modal'
import toast from 'react-hot-toast'
import { Calendar, Plus, Trash2, MapPin, Users, Clock, Upload, Image, Loader2, Link } from 'lucide-react'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'

export default function ActivitiesManager() {
  const { profile } = useAuth()
  const [activities, setActivities] = useState([])
  const [loading, setLoading]       = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [saving, setSaving]         = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageSource, setImageSource] = useState('upload') // 'upload' | 'url'

  const [form, setForm] = useState({
    title: '',
    description: '',
    activity_date: '',
    location: '',
    max_participants: '',
    image_url: '',
  })

  const load = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .order('activity_date', { ascending: false })
      if (error) throw error
      setActivities(data || [])
    } catch (e) {
      toast.error('فشل تحميل الفعاليات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      return toast.error('يرجى اختيار ملف صورة فقط')
    }

    setUploadingImage(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`
      const filePath = `${fileName}`

      // Upload to 'activities' bucket
      const { error: uploadError } = await supabase.storage
        .from('activities')
        .upload(filePath, file, { cacheControl: '3600', upsert: true })

      if (uploadError) {
        if (uploadError.message.includes('Bucket not found') || uploadError.message.includes('does not exist')) {
          throw new Error('حاوية التخزين "activities" غير موجودة في Supabase. يرجى إنشاؤها وتفعيل الوصول العام لها، أو استخدام رابط صورة مباشر.')
        }
        throw uploadError
      }

      // Get public URL
      const { data } = supabase.storage
        .from('activities')
        .getPublicUrl(filePath)

      setForm(prev => ({ ...prev, image_url: data.publicUrl }))
      toast.success('تم رفع الصورة بنجاح 📸')
    } catch (err) {
      toast.error(err.message || 'فشل رفع الصورة')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('العنوان مطلوب')
    if (!form.activity_date) return toast.error('تاريخ الفعالية مطلوب')

    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        activity_date: new Date(form.activity_date).toISOString(),
        location: form.location.trim() || null,
        max_participants: form.max_participants ? parseInt(form.max_participants) : null,
        image_url: form.image_url.trim() || null,
        created_by: profile.id,
        is_published: true
      }

      const { error } = await supabase.from('activities').insert([payload])
      if (error) throw error

      toast.success('🎉 تم حفظ الفعالية بنجاح')
      setShowModal(false)
      setForm({
        title: '',
        description: '',
        activity_date: '',
        location: '',
        max_participants: '',
        image_url: '',
      })
      load()
    } catch (e) {
      toast.error(e.message || 'فشل حفظ الفعالية')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذه الفعالية؟')) return
    setDeletingId(id)
    try {
      const { error } = await supabase.from('activities').delete().eq('id', id)
      if (error) throw error
      toast.success('تم حذف الفعالية بنجاح')
      load()
    } catch (e) {
      toast.error('فشل حذف الفعالية')
    } finally {
      setDeletingId(null)
    }
  }

  const isFuture = (dateStr) => new Date(dateStr) > new Date()

  return (
    <div className="space-y-6">
      {/* Header action */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--foreground)' }}>إدارة الفعاليات</h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>إضافة وحذف الأنشطة والفعاليات العامة (القادمة والسابقة)</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90"
          style={{ background: 'var(--primary)', color: 'var(--primary-foreground)' }}
        >
          <Plus size={16} /> فعالية جديدة
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--primary)' }} />
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-16 rounded-2xl" style={{ border: '1px solid var(--border)', background: 'var(--card)' }}>
          <Calendar size={48} className="mx-auto mb-4 opacity-30" style={{ color: 'var(--primary)' }} />
          <p className="text-lg font-medium" style={{ color: 'var(--muted-foreground)' }}>لا توجد فعاليات مضافة حالياً</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((act) => {
            const future = isFuture(act.activity_date)
            return (
              <div
                key={act.id}
                className="rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
                style={{ border: '1px solid var(--border)', background: 'var(--card)' }}
              >
                <div>
                  {act.image_url ? (
                    <img src={act.image_url} alt={act.title} className="w-full h-40 object-cover" />
                  ) : (
                    <div className="w-full h-40 flex items-center justify-center" style={{ background: 'var(--secondary)' }}>
                      <Calendar size={36} style={{ color: 'var(--primary)' }} />
                    </div>
                  )}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-bold"
                        style={{
                          background: future ? 'rgba(16,185,129,0.15)' : 'rgba(154,110,69,0.15)',
                          color: future ? '#34d399' : 'var(--muted-foreground)'
                        }}
                      >
                        {future ? 'قادمة' : 'سابقة'}
                      </span>
                    </div>
                    <h3 className="font-bold text-base line-clamp-1" style={{ color: 'var(--foreground)' }} title={act.title}>
                      {act.title}
                    </h3>
                    <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                      {act.description || 'لا يوجد وصف.'}
                    </p>
                    <div className="space-y-1.5 pt-2 text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--muted-foreground)' }}>
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} style={{ color: 'var(--primary)' }} />
                        <span>{format(new Date(act.activity_date), 'eeee، dd/MM/yyyy HH:mm', { locale: ar })}</span>
                      </div>
                      {act.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin size={13} style={{ color: 'var(--primary)' }} />
                          <span>{act.location}</span>
                        </div>
                      )}
                      {act.max_participants && (
                        <div className="flex items-center gap-1.5">
                          <Users size={13} style={{ color: 'var(--primary)' }} />
                          <span>الحد الأقصى: {act.max_participants} مشارك</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3 flex justify-end" style={{ borderTop: '1px solid var(--border)', background: 'rgba(44,20,9,0.2)' }}>
                  <Button
                    size="xs"
                    variant="danger"
                    loading={deletingId === act.id}
                    disabled={deletingId !== null}
                    onClick={() => handleDelete(act.id)}
                  >
                    <Trash2 size={13} /> حذف
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Activity Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="إضافة فعالية جديدة">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>العنوان *</label>
            <input
              required
              value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="مثال: ورشة عمل تصميم الواجهات"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors"
              style={{ background: 'var(--secondary)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>الوصف</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="وصف وتفاصيل الفعالية..."
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors resize-none leading-relaxed"
              style={{ background: 'var(--secondary)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>تاريخ ووقت الفعالية *</label>
              <input
                required
                type="datetime-local"
                value={form.activity_date}
                onChange={e => setForm(p => ({ ...p, activity_date: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors"
                style={{ background: 'var(--secondary)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>الموقع</label>
              <input
                value={form.location}
                onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                placeholder="مثال: القاعة الرئيسية أو زووم"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors"
                style={{ background: 'var(--secondary)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>الحد الأقصى للمشاركين</label>
              <input
                type="number"
                value={form.max_participants}
                onChange={e => setForm(p => ({ ...p, max_participants: e.target.value }))}
                placeholder="اتركه فارغاً لعدد غير محدود"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors"
                style={{ background: 'var(--secondary)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>مصدر صورة الفعالية</label>
              <div className="flex gap-2 p-1 rounded-xl mb-2" style={{ background: 'var(--secondary)' }}>
                <button
                  type="button"
                  onClick={() => setImageSource('upload')}
                  className="flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                  style={imageSource === 'upload' ? { background: 'var(--primary)', color: 'var(--primary-foreground)' } : { color: 'var(--muted-foreground)' }}
                >
                  <Upload size={13} /> رفع ملف
                </button>
                <button
                  type="button"
                  onClick={() => setImageSource('url')}
                  className="flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                  style={imageSource === 'url' ? { background: 'var(--primary)', color: 'var(--primary-foreground)' } : { color: 'var(--muted-foreground)' }}
                >
                  <Link size={13} /> رابط مباشر
                </button>
              </div>

              {imageSource === 'upload' ? (
                <div
                  className="relative border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors"
                  style={{ borderColor: 'var(--border)', background: 'var(--secondary)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  {uploadingImage ? (
                    <div className="flex flex-col items-center gap-1.5 text-xs" style={{ color: 'var(--primary)' }}>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>جاري رفع الصورة...</span>
                    </div>
                  ) : form.image_url ? (
                    <div className="text-center space-y-2">
                      <img src={form.image_url} alt="Preview" className="h-16 w-auto object-cover rounded-lg mx-auto border" style={{ borderColor: 'var(--border)' }} />
                      <span className="text-[10px] block truncate max-w-[200px]" style={{ color: 'var(--muted-foreground)' }}>تم الرفع بنجاح</span>
                    </div>
                  ) : (
                    <div className="text-center space-y-1" style={{ color: 'var(--muted-foreground)' }}>
                      <Image size={24} className="mx-auto mb-1 opacity-70" />
                      <span className="text-xs font-semibold block">اختر صورة أو اسحبها هنا</span>
                      <span className="text-[10px] block">PNG, JPG, GIF حتى 5MB</span>
                    </div>
                  )}
                </div>
              ) : (
                <input
                  value={form.image_url}
                  onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors"
                  style={{ background: 'var(--secondary)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all"
              style={{ background: 'var(--secondary)', color: 'var(--foreground)', border: '1px solid var(--border)' }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-60"
              style={{ background: 'var(--primary)', color: 'var(--primary-foreground)', boxShadow: '0 4px 16px rgba(196,136,60,0.25)' }}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'حفظ الفعالية'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
