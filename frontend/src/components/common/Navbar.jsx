import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, LayoutDashboard, ChevronDown, User, Calendar } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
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

export default function Navbar() {
  const { user, profile, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 border-b"
      style={{
        backgroundColor: 'rgba(253, 248, 243, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderColor: COLORS.neutral.border,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* ═══ Brand with Logo ═══ */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative w-12 h-12 rounded-xl overflow-hidden p-0.5"
              style={{
                background: `linear-gradient(135deg, ${COLORS.accent.gold}40, ${COLORS.espresso[500]}40)`
              }}
            >
              <div
                className="w-full h-full rounded-xl flex items-center justify-center overflow-hidden"
                style={{ backgroundColor: COLORS.neutral.bg }}
              >
                <img
                  src="/assets/photo_2026-07-01_01-13-37-removebg-preview.png"
                  alt="Skills Café"
                  className="w-10 h-10 object-contain group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                />
              </div>
            </motion.div>
            <div className="hidden sm:block">
              <div
                className="text-lg font-bold"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.espresso[800]}, ${COLORS.espresso[600]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                مقهى المهارات
              </div>
            </div>
          </Link>



          {/* ═══ Right Side Actions ═══ */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Dashboard Link */}
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="group flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300"
                  style={{ color: COLORS.espresso[600] }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = COLORS.espresso[800]
                    e.currentTarget.style.backgroundColor = COLORS.neutral.card
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = COLORS.espresso[600]
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:block">{isAdmin ? 'الإدارة' : 'لوحتي'}</span>
                </Link>

                {/* Avatar Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setOpen(!open)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-300"
                    style={{
                      color: COLORS.espresso[700],
                      backgroundColor: open ? COLORS.neutral.card : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!open) e.currentTarget.style.backgroundColor = COLORS.neutral.card
                    }}
                    onMouseLeave={(e) => {
                      if (!open) e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    {/* Avatar Circle */}
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{
                        background: `linear-gradient(135deg, ${COLORS.accent.gold}20, ${COLORS.espresso[500]}20)`,
                        color: COLORS.espresso[700],
                        border: `1px solid ${COLORS.accent.gold}30`,
                      }}
                    >
                      {profile?.username?.[0]?.toUpperCase() || <User size={14} />}
                    </div>
                    <span className="text-sm font-semibold hidden sm:block">
                      {profile?.username || profile?.full_name || 'مستخدم'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                      style={{ color: COLORS.espresso[500] }}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {open && (
                      <>
                        {/* Backdrop */}
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onClick={() => setOpen(false)}
                          className="fixed inset-0 z-40"
                        />

                        {/* Dropdown Card */}
                        <motion.div
                          initial={{ opacity: 0, y: -8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.97 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className="absolute left-0 mt-2 w-56 rounded-2xl shadow-xl overflow-hidden z-50"
                          style={{
                            backgroundColor: COLORS.neutral.bg,
                            border: `1px solid ${COLORS.neutral.border}`,
                          }}
                        >
                          {/* User Info */}
                          <div
                            className="px-4 py-3"
                            style={{ borderBottom: `1px solid ${COLORS.neutral.border}` }}
                          >
                            <p className="text-xs mb-1" style={{ color: COLORS.espresso[500] }}>
                              مسجّل كـ
                            </p>
                            <p className="text-sm font-bold truncate" style={{ color: COLORS.espresso[800] }}>
                              {profile?.username || profile?.full_name}
                            </p>
                            {profile?.email && (
                              <p className="text-xs truncate mt-0.5" style={{ color: COLORS.espresso[500] }}>
                                {profile.email}
                              </p>
                            )}
                          </div>

                          {/* Logout Button */}
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all duration-300"
                            style={{ color: '#ef4444' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent'
                            }}
                          >
                            <LogOut className="w-4 h-4" />
                            تسجيل الخروج
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                {/* Mobile Events Link */}
                <Link
                  to="/events"
                  className="md:hidden px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300"
                  style={{ color: COLORS.espresso[600] }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = COLORS.espresso[800]
                    e.currentTarget.style.backgroundColor = COLORS.neutral.card
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = COLORS.espresso[600]
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <Calendar className="w-4 h-4" />
                </Link>

                {/* Login Button */}
                <Link
                  to="/auth"
                  className="group relative px-5 py-2.5 rounded-xl text-sm font-bold text-white overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`
                  }}
                >
                  <span className="relative">
                    تسجيل الدخول
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  )
}