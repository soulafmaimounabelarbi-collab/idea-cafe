import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Coffee, Eye, EyeOff, LogIn, Loader2, User, Key } from 'lucide-react'
import toast from 'react-hot-toast'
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
  neutral: {
    bg: '#FDF8F3',
    card: '#F5EDE3',
    border: '#E5D5C3',
    darkBg: '#1A1210',
  }
}

export default function Auth() {
  const { signIn, profile } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await signIn(form.email, form.password)
      toast.success('أهلاً بعودتك! ☕')
      // Redirect based on role from profiles table
      if (data?.role === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      toast.error(
        err.message === 'Invalid login credentials'
          ? 'البريد أو كلمة المرور غير صحيحة'
          : err.message || 'فشل تسجيل الدخول'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: COLORS.neutral.bg, fontFamily: "'Tajawal', sans-serif" }}
    >
      {/* ── Radial mesh background ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden
        style={{
          background: [
            `radial-gradient(ellipse 70% 50% at 20% 20%, ${COLORS.accent.gold}20 0%, transparent 60%)`,
            `radial-gradient(ellipse 60% 50% at 80% 80%, ${COLORS.espresso[500]}15 0%, transparent 60%)`,
          ].join(', '),
        }}
      />

      {/* ── Floating steam particles ── */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: 8 + i * 4,
            height: 8 + i * 4,
            background: COLORS.accent.gold,
            left: `${10 + i * 18}%`,
            top: `${15 + (i % 3) * 28}%`,
          }}
          animate={{ y: [-15, 15, -15], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* ── Brand header ── */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background: `linear-gradient(135deg, ${COLORS.accent.gold}20, ${COLORS.espresso[500]}20)`,
              border: `1px solid ${COLORS.accent.gold}40`,
            }}
          >
            <Coffee className="w-8 h-8" style={{ color: COLORS.espresso[700] }} />
          </motion.div>

          <h1
            className="text-3xl font-black mb-1"
            style={{
              background: `linear-gradient(135deg, ${COLORS.espresso[800]}, ${COLORS.espresso[600]})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            مقهى المهارات
          </h1>
          <p className="text-sm italic" style={{ color: COLORS.espresso[500] }}>
            Where passion meets talent ☕
          </p>
        </div>

        {/* ── Login card ── */}
        <div
          className="rounded-3xl p-8"
          style={{
            background: COLORS.neutral.bg,
            border: `1px solid ${COLORS.neutral.border}`,
            boxShadow: '0 24px 60px rgba(43,24,16,0.12)',
          }}
        >
          <h2 className="text-xl font-bold mb-6 text-center" style={{ color: COLORS.espresso[800] }}>
            تسجيل الدخول
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: COLORS.espresso[700] }}>
                البريد الإلكتروني
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  required
                  dir="ltr"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300"
                  style={{
                    background: COLORS.neutral.card,
                    border: `1px solid ${COLORS.neutral.border}`,
                    color: COLORS.espresso[800]
                  }}
                  onFocus={e => e.target.style.borderColor = COLORS.accent.gold}
                  onBlur={e => e.target.style.borderColor = COLORS.neutral.border}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: COLORS.espresso[700] }}>
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  name="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300"
                  style={{
                    background: COLORS.neutral.card,
                    border: `1px solid ${COLORS.neutral.border}`,
                    color: COLORS.espresso[800],
                    paddingLeft: '3rem',
                  }}
                  onFocus={e => e.target.style.borderColor = COLORS.accent.gold}
                  onBlur={e => e.target.style.borderColor = COLORS.neutral.border}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
                  style={{ color: COLORS.espresso[500] }}
                  onMouseEnter={e => e.currentTarget.style.color = COLORS.espresso[700]}
                  onMouseLeave={e => e.currentTarget.style.color = COLORS.espresso[500]}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-300 hover:opacity-90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed mt-1 text-white shadow-md hover:shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`,
              }}
            >
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> جارٍ التحقق...</>
                : <><LogIn className="w-4 h-4" /> تسجيل الدخول</>
              }
            </button>
          </form>

          {/* Footer link */}
          <div className="mt-6 pt-5" style={{ borderTop: `1px solid ${COLORS.neutral.border}` }}>
            <p className="text-center text-sm" style={{ color: COLORS.espresso[600] }}>
              لا تملك حساباً؟{' '}
              <button
                type="button"
                className="font-bold transition-colors duration-200"
                style={{ color: COLORS.espresso[700] }}
                onMouseEnter={e => e.currentTarget.style.color = COLORS.accent.gold}
                onMouseLeave={e => e.currentTarget.style.color = COLORS.espresso[700]}
                onClick={() => {
                  navigate('/')
                  setTimeout(() => document.getElementById('join')?.scrollIntoView({ behavior: 'smooth' }), 100)
                }}
              >
                قدّم طلب انضمام ←
              </button>
            </p>
          </div>
        </div>

        {/* Back to home */}
        <p className="text-center text-xs mt-5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="transition-colors duration-200 hover:underline"
            style={{ color: COLORS.espresso[500] }}
          >
            ← العودة إلى الصفحة الرئيسية
          </button>
        </p>
      </motion.div>
    </div>
  )
}
