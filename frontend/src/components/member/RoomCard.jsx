import { useNavigate } from 'react-router-dom'
import { Users, MessageCircle, ArrowLeft, Lock, Globe } from 'lucide-react'
import { motion } from 'framer-motion'

export default function RoomCard({ room, index = 0 }) {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      onClick={() => navigate(`/rooms/${room.id}`)}
      className="rounded-2xl cursor-pointer p-5 transition-all duration-300 hover:-translate-y-1"
      style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(196,136,60,0.3)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg line-clamp-1" style={{ color: 'var(--foreground)' }}>{room.name}</h3>
            {room.is_private
              ? <Lock size={13} style={{ color: 'var(--muted-foreground)' }} className="shrink-0" />
              : <Globe size={13} style={{ color: '#34d399' }} className="shrink-0" />
            }
          </div>
          <p className="text-xs font-medium" style={{ color: 'var(--muted-foreground)' }}>
            بواسطة: {room.owner?.username || room.owner?.full_name || '—'}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mr-3" style={{ background: 'rgba(196,136,60,0.15)', border: '1px solid rgba(196,136,60,0.25)' }}>
          <MessageCircle size={18} style={{ color: 'var(--primary)' }} />
        </div>
      </div>

      {/* Description */}
      <p className="text-sm mb-4 line-clamp-2 leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>{room.description}</p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--muted-foreground)' }}>
          <Users size={13} />
          <span>{room.member_count ?? 0} عضو</span>
        </div>
        <div className="flex items-center gap-1 text-xs font-bold" style={{ color: 'var(--primary)' }}>
          <span>دخول الغرفة</span>
          <ArrowLeft size={13} className="rtl-flip" />
        </div>
      </div>
    </motion.div>
  )
}
