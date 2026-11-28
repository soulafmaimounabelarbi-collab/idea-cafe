import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/common/Navbar'
import RequestsTable from '../components/admin/RequestsTable'
import RoomRequestsTable from '../components/admin/RoomRequestsTable'
import AnnouncementForm from '../components/admin/AnnouncementForm'
import ActivitiesManager from '../components/admin/ActivitiesManager'
import { Users, DoorOpen, Megaphone, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'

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

const TABS = [
  { id: 'requests', label: 'طلبات الانضمام', icon: Users },
  { id: 'rooms', label: 'طلبات الغرف', icon: DoorOpen },
  { id: 'announce', label: 'الإعلانات', icon: Megaphone },
  { id: 'activities', label: 'الفعاليات', icon: Calendar },
]

export default function AdminDashboard() {
  const { profile } = useAuth()
  const [tab, setTab] = useState('requests')

  return (
    <div
      dir="rtl"
      className="min-h-screen"
      style={{ background: COLORS.neutral.bg, color: COLORS.espresso[700], fontFamily: "'Tajawal', sans-serif" }}
    >
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black" style={{ color: COLORS.espresso[800] }}>لوحة الإدارة</h1>
            <p className="text-sm mt-1" style={{ color: COLORS.espresso[650] }}>أهلاً، {profile?.full_name || profile?.username} 👋</p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid sm:grid-cols-4 gap-5 mb-8">
          {[
            { label: 'الطلبات المعلّقة', value: '—', color: COLORS.category.amber, icon: Users },
            { label: 'غرف نشطة', value: '—', color: COLORS.category.teal, icon: DoorOpen },
            { label: 'إعلانات مُرسلة', value: '—', color: COLORS.espresso[600], icon: Megaphone },
            { label: 'الفعاليات', value: '—', color: COLORS.category.sage, icon: Calendar },
          ].map((s, index) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-5 rounded-3xl flex items-center gap-4 shadow-sm"
              style={{ background: COLORS.neutral.bg, border: `1px solid ${COLORS.neutral.border}` }}
            >
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ background: `${s.color}15` }}
              >
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-2xl font-black" style={{ color: COLORS.espresso[800] }}>{s.value}</p>
                <p className="text-xs font-semibold" style={{ color: COLORS.espresso[500] }}>{s.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div
          className="flex flex-wrap gap-1 p-1 rounded-xl w-fit mb-6"
          style={{ backgroundColor: COLORS.neutral.card, border: `1px solid ${COLORS.neutral.border}` }}
        >
          {TABS.map(t => (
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
              <t.icon size={14} />
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Tab content ── */}
        {tab === 'requests' && <RequestsTable />}
        {tab === 'rooms' && <RoomRequestsTable />}
        {tab === 'announce' && <AnnouncementForm />}
        {tab === 'activities' && <ActivitiesManager />}
      </div>
    </div>
  )
}

