import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { roomsAPI } from '../services/api'
import { supabase } from '../services/supabaseClient'
import Navbar from '../components/common/Navbar'
import RoomCard from '../components/member/RoomCard'
import Modal from '../components/common/Modal'
import Loader from '../components/common/Loader'
import toast from 'react-hot-toast'
import { Plus, DoorOpen, Megaphone, Bell, Calendar, MapPin, Clock, Users, Coffee } from 'lucide-react'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'
import { motion, AnimatePresence } from 'framer-motion'

/* ─── Coffee-Tech Color Palette ─── */
const COLORS = {
  espresso: {
    900: '#3A2318',
    800: '#4D2F1F',
    700: '#6B3E20',
    600: '#8B5A3C',
    500: '#A67C52',
    400: '#C4835A',
  },
  accent: {
    gold: '#D4A574',
    cream: '#E8D4BE',
    tan: '#C4A57B',
  },
  category: {
    sage: '#8B9A7A',
    teal: '#5C8B8B',
    amber: '#C4883C',
  },
  neutral: {
    bg: '#FBF4EB',
    card: '#F5EDE3',
    border: '#E5D5C3',
    darkBg: '#1A1210',
  }
}

export default function MemberDashboard() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [rooms, setRooms]             = useState([])
  const [announcements, setAnn]       = useState([])
  const [activities, setActivities]   = useState([])
  const [loading, setLoading]         = useState(true)
  const [showModal, setShowModal]     = useState(false)
  const [newRoom, setNewRoom]         = useState({ name: '', description: '' })
  const [saving, setSaving]           = useState(false)
  const [tab, setTab]                 = useState('rooms')

  useEffect(() => {
    Promise.all([
      roomsAPI.getAll(),
      supabase.from('announcements').select('*, author:created_by(username)').order('created_at', { ascending: false }).limit(5),
      supabase.from('activities').select('*').eq('is_published', true).order('activity_date', { ascending: false })
    ]).then(([r, { data: a }, { data: act }]) => {
      setRooms(r || [])
      setAnn(a || [])
      setActivities(act || [])
    }).catch(() => {
      toast.error('حدث خطأ في تحميل البيانات')
    }).finally(() => setLoading(false))
  }, [])

  const handleCreateRoom = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await roomsAPI.create({ ...newRoom, owner_id: profile.id, status: 'pending' })
      toast.success('تم إرسال طلب إنشاء الغرفة للمراجعة ✅')
      setShowModal(false)
      setNewRoom({ name: '', description: '' })
    } catch {
      toast.error('فشل إنشاء الغرفة')
    } finally {
      setSaving(false)
    }
  }

  const isFuture = (dateStr) => new Date(dateStr) > new Date()

  return (
    <div
      dir="rtl"
      className="min-h-screen"
      style={{ background: COLORS.neutral.bg, color: COLORS.espresso[700], fontFamily: "'Tajawal', sans-serif" }}
    >
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-black" style={{ color: COLORS.espresso[800] }}>
              مرحباً، {profile?.full_name || profile?.username} 👋
            </h1>
            <p className="text-sm mt-1" style={{ color: COLORS.espresso[600] }}>
              استكشف غرف النقاش والفعاليات وشارك في المقهى التعليمي
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white shadow-md hover:shadow-lg transition-all duration-300"
            style={{ background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})` }}
          >
            <Plus size={16} /> طلب غرفة جديدة
          </motion.button>
        </div>

        {/* Tabs */}
        <div
          className="flex gap-1 p-1 rounded-xl w-fit mb-6"
          style={{ backgroundColor: COLORS.neutral.card, border: `1px solid ${COLORS.neutral.border}` }}
        >
          {[
            { id: 'rooms',      label: 'غرف النقاش',  icon: DoorOpen  },
            { id: 'activities', label: 'الفعاليات',   icon: Calendar  },
            { id: 'ann',        label: 'الإعلانات',    icon: Megaphone },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300"
              style={
                tab === t.id
                  ? { background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`, color: '#ffffff' }
                  : { color: COLORS.espresso[600], background: 'transparent' }
              }
              onMouseEnter={e => { if (tab !== t.id) e.currentTarget.style.color = COLORS.espresso[800] }}
              onMouseLeave={e => { if (tab !== t.id) e.currentTarget.style.color = COLORS.espresso[600] }}
            >
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader variant="coffee" />
        ) : tab === 'rooms' ? (
          rooms.length === 0 ? (
            <div className="text-center py-20 rounded-3xl" style={{ border: `1px solid ${COLORS.neutral.border}`, background: COLORS.neutral.bg }}>
              <DoorOpen size={48} className="mx-auto mb-3 opacity-40" style={{ color: COLORS.accent.gold }} />
              <p className="font-medium text-lg" style={{ color: COLORS.espresso[500] }}>لا توجد غرف متاحة بعد</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((r, i) => <RoomCard key={r.id} room={r} index={i} />)}
            </div>
          )
        ) : tab === 'activities' ? (
          activities.length === 0 ? (
            <div className="text-center py-20 rounded-3xl" style={{ border: `1px solid ${COLORS.neutral.border}`, background: COLORS.neutral.bg }}>
              <Calendar size={48} className="mx-auto mb-3 opacity-40" style={{ color: COLORS.accent.gold }} />
              <p className="font-medium text-lg" style={{ color: COLORS.espresso[500] }}>لا توجد فعاليات قادمة حالياً</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activities.map((act, i) => {
                const future = isFuture(act.activity_date)
                const activityColor = future ? COLORS.category.sage : COLORS.espresso[400]
                return (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-md"
                    style={{ border: `1px solid ${COLORS.neutral.border}`, background: COLORS.neutral.bg }}
                  >
                    <div>
                      {act.image_url ? (
                        <img src={act.image_url} alt={act.title} className="w-full h-40 object-cover" />
                      ) : (
                        <div className="w-full h-40 flex items-center justify-center" style={{ background: COLORS.neutral.card }}>
                          <Calendar size={36} style={{ color: COLORS.accent.gold }} />
                        </div>
                      )}
                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span
                            className="px-2.5 py-1 rounded-full text-xs font-bold"
                            style={{
                              background: `${activityColor}15`,
                              color: activityColor
                            }}
                          >
                            {future ? 'قادمة' : 'سابقة'}
                          </span>
                        </div>
                        <h3 className="font-bold text-base line-clamp-1" style={{ color: COLORS.espresso[800] }} title={act.title}>
                          {act.title}
                        </h3>
                        <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: COLORS.espresso[600] }}>
                          {act.description || 'لا يوجد وصف لهذه الفعالية.'}
                        </p>
                        <div className="space-y-1.5 pt-2 text-xs" style={{ borderTop: `1px solid ${COLORS.neutral.border}`, color: COLORS.espresso[500] }}>
                          <div className="flex items-center gap-1.5">
                            <Clock size={13} style={{ color: COLORS.accent.gold }} />
                            <span>{format(new Date(act.activity_date), 'eeee، dd/MM/yyyy HH:mm', { locale: ar })}</span>
                          </div>
                          {act.location && (
                            <div className="flex items-center gap-1.5">
                              <MapPin size={13} style={{ color: COLORS.accent.gold }} />
                              <span>{act.location}</span>
                            </div>
                          )}
                          {act.max_participants && (
                            <div className="flex items-center gap-1.5">
                              <Users size={13} style={{ color: COLORS.accent.gold }} />
                              <span>الحد الأقصى: {act.max_participants} مشارك</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )
        ) : (
          <div className="space-y-4">
            {announcements.length === 0 ? (
              <div className="text-center py-16 rounded-3xl" style={{ border: `1px solid ${COLORS.neutral.border}`, background: COLORS.neutral.bg }}>
                <Bell size={40} className="mx-auto mb-3 opacity-40" style={{ color: COLORS.accent.gold }} />
                <p className="font-medium" style={{ color: COLORS.espresso[500] }}>لا توجد إعلانات حالياً</p>
              </div>
            ) : announcements.map(a => (
              <div key={a.id} className="p-5 rounded-2xl shadow-sm" style={{ border: `1px solid ${COLORS.neutral.border}`, background: COLORS.neutral.bg }}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${COLORS.accent.gold}15` }}>
                    <Megaphone size={16} style={{ color: COLORS.accent.gold }} />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1" style={{ color: COLORS.espresso[800] }}>{a.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: COLORS.espresso[600] }}>{a.content}</p>
                    <p className="text-xs mt-2" style={{ color: COLORS.espresso[500], opacity: 0.8 }}>بواسطة: {a.author?.username || 'الإدارة'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create room modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="طلب غرفة نقاش جديدة">
        <form onSubmit={handleCreateRoom} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: COLORS.espresso[750] }}>اسم الغرفة *</label>
            <input
              required
              value={newRoom.name}
              onChange={e => setNewRoom(p => ({ ...p, name: e.target.value }))}
              placeholder="مثال: غرفة البرمجة"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300"
              style={{ background: COLORS.neutral.card, border: `1px solid ${COLORS.neutral.border}`, color: COLORS.espresso[800] }}
              onFocus={e => e.target.style.borderColor = COLORS.accent.gold}
              onBlur={e => e.target.style.borderColor = COLORS.neutral.border}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: COLORS.espresso[750] }}>الوصف *</label>
            <textarea
              required
              rows={4}
              value={newRoom.description}
              onChange={e => setNewRoom(p => ({ ...p, description: e.target.value }))}
              placeholder="وصف موضوع الغرفة وهدفها..."
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300 resize-none leading-relaxed"
              style={{ background: COLORS.neutral.card, border: `1px solid ${COLORS.neutral.border}`, color: COLORS.espresso[800] }}
              onFocus={e => e.target.style.borderColor = COLORS.accent.gold}
              onBlur={e => e.target.style.borderColor = COLORS.neutral.border}
            />
          </div>
          <div className="flex gap-3 pt-4" style={{ borderTop: `1px solid ${COLORS.neutral.border}` }}>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all duration-300"
              style={{ background: COLORS.neutral.card, color: COLORS.espresso[700], border: `1px solid ${COLORS.neutral.border}` }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 hover:opacity-90 disabled:opacity-60 text-white shadow-md hover:shadow-lg"
              style={{ background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})` }}
            >
              إرسال الطلب
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
