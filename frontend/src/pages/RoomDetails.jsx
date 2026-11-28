import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { roomsAPI } from '../services/api'
import { useSocket } from '../context/SocketContext'
import Navbar from '../components/common/Navbar'
import ChatBox from '../components/member/ChatBox'
import QuizBuilder from '../components/member/QuizBuilder'
import Loader from '../components/common/Loader'
import { ArrowRight, MessageCircle, BookOpen, Users, Star, ArrowLeft } from 'lucide-react'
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
  neutral: {
    bg: '#FBF4EB',
    card: '#F5EDE3',
    border: '#E5D5C3',
  }
}

export default function RoomDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { joinRoom, leaveRoom } = useSocket()

  const [room, setRoom]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab]     = useState('chat')

  useEffect(() => {
    roomsAPI.getById(id)
      .then(setRoom)
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false))

    joinRoom(id)
    return () => leaveRoom(id)
  }, [id])

  if (loading) return <><Navbar /><Loader variant="coffee" fullScreen /></>
  if (!room)   return null

  const TABS = [
    { id: 'chat',    label: 'الدردشة',     icon: MessageCircle },
    { id: 'content', label: 'المحتوى',     icon: BookOpen      },
    { id: 'quiz',    label: 'إنشاء اختبار', icon: Star          },
  ]

  return (
    <div
      dir="rtl"
      className="min-h-screen"
      style={{ background: COLORS.neutral.bg, color: COLORS.espresso[700], fontFamily: "'Tajawal', sans-serif" }}
    >
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 text-sm transition-colors duration-200 mb-6 hover:opacity-85 font-semibold"
          style={{ color: COLORS.espresso[600] }}
        >
          <ArrowRight size={15} />
          العودة إلى لوحتي
        </button>

        {/* Room header */}
        <div
          className="rounded-3xl p-6 mb-6 shadow-sm"
          style={{ background: COLORS.neutral.bg, border: `1px solid ${COLORS.neutral.border}` }}
        >
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: `${COLORS.accent.gold}15` }}
            >
              <MessageCircle size={26} style={{ color: COLORS.accent.gold }} />
            </div>
            <div>
              <h1 className="text-2xl font-black" style={{ color: COLORS.espresso[800] }}>{room.name}</h1>
              <p className="text-sm mt-0.5" style={{ color: COLORS.espresso[600] }}>{room.description}</p>
              <div className="flex items-center gap-3 mt-3 text-xs" style={{ color: COLORS.espresso[550] }}>
                <span className="flex items-center gap-1"><Users size={12} /> {room.member_count ?? 0} عضو</span>
                <span>•</span>
                <span>صاحب الغرفة: {room.owner?.username || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          className="flex gap-1 p-1 rounded-xl w-fit mb-6"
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
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === 'chat'    && <ChatBox roomId={id} />}
        {tab === 'quiz'    && <QuizBuilder roomId={id} />}
        {tab === 'content' && (
          <div
            className="rounded-3xl p-6 shadow-sm"
            style={{ background: COLORS.neutral.bg, border: `1px solid ${COLORS.neutral.border}` }}
          >
            <h2 className="text-xl font-bold mb-4" style={{ color: COLORS.espresso[800] }}>محتوى الغرفة</h2>
            {room.room_content?.length > 0 ? (
              <div className="space-y-3">
                {room.room_content.map(c => (
                  <div key={c.id} className="rounded-xl p-4" style={{ background: COLORS.neutral.card, border: `1px solid ${COLORS.neutral.border}` }}>
                    <h4 className="font-bold mb-1" style={{ color: COLORS.espresso[850] }}>{c.title}</h4>
                    <p className="text-sm" style={{ color: COLORS.espresso[650] }}>{c.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-8" style={{ color: COLORS.espresso[500] }}>لا يوجد محتوى بعد في هذه الغرفة.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
