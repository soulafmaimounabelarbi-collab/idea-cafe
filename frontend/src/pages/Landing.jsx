import { useState, useEffect } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  Menu, X, ChevronDown, Users, Send, ArrowRight,
  BookOpen, MessageSquare, Zap, Globe, Award, Shield,
  UserCheck, Layout, Brain, Loader2, Calendar, Sparkles, Star,
} from 'lucide-react'
import { supabase } from '../services/supabaseClient'
import { joinRequestsAPI } from '../services/api'
import toast from 'react-hot-toast'

const logo = '/assets/photo_2026-07-01_01-13-37-removebg-preview.png'

/* ─── Coffee-Tech Color Palette ─── */
const COLORS = {
  // Primary Espresso Browns
  espresso: {
    900: '#3A2318',  // Near-black for headers
    800: '#4D2F1F',
    700: '#6B3E20',  // Body text minimum
    600: '#8B5A3C',
    500: '#A67C52',
    400: '#C4835A',  // Hover states
  },
  // Accent Warm Highlights
  accent: {
    gold: '#D4A574',
    cream: '#E8D4BE',
    tan: '#C4A57B',
  },
  // Skill Category Accents (10-15% usage)
  category: {
    sage: '#8B9A7A',    // Workshop/Learning
    teal: '#5C8B8B',    // Beverage/Social
    amber: '#C4883C',   // New/Featured
  },
  // Neutrals
  neutral: {
    bg: '#FBF4EB',       // Page background (warm cream)
    card: '#F5EDE3',     // Card background
    border: '#E5D5C3',   // Dividers
    darkBg: '#1A1210',   // Dark mode background
  }
}

/* ─── Animation Variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

const stagger = {
  show: { transition: { staggerChildren: 0.1 } }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: 'easeOut' } }
}

/* ─── Platform Features ─── */
const features = [
  { icon: MessageSquare, title: 'غرف نقاش متخصصة', desc: 'غرف موضوعية منظّمة تجمع المهتمين بنفس المجال في بيئة تفاعلية.', color: COLORS.category.teal },
  { icon: BookOpen, title: 'محتوى تعليمي', desc: 'مشاركة مقالات، فيديوهات، وملخصات من أفضل المصادر العالمية.', color: COLORS.category.sage },
  { icon: Zap, title: 'اختبارات تفاعلية', desc: 'اختبر معلوماتك وتنافس مع أعضاء المجتمع بطريقة ممتعة.', color: COLORS.category.amber },
  { icon: Globe, title: 'مجتمع عالمي', desc: 'تواصل مع متعلمين من مختلف البلدان العربية والعالم.', color: COLORS.espresso[500] },
  { icon: Award, title: 'شارات وإنجازات', desc: 'اكسب شارات تعكس مساهمتك وتطورك داخل المجتمع.', color: COLORS.accent.gold },
  { icon: Shield, title: 'بيئة آمنة ومحترمة', desc: 'قواعد واضحة ومشرفون نشطون لضمان بيئة إيجابية للجميع.', color: COLORS.espresso[700] },
]

/* ─── Steps ─── */
const steps = [
  { title: 'سجّل طلبك', desc: 'أرسل اسمك وبريدك وسبب انضمامك في ثوانٍ.', icon: UserCheck },
  { title: 'راجع الفريق', desc: 'يراجع الفريق الطلب ويرسل لك بيانات الدخول.', icon: Layout },
  { title: 'ابدأ التعلم', desc: 'ادخل غرفك المفضلة وشارك في النقاشات فوراً.', icon: Brain },
]

/* ══════════════════════════════════════════════════════════
   Landing Page Component
══════════════════════════════════════════════════════════ */
export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', reason: '' })

  const { scrollYProgress } = useScroll()
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95])

  /* ── Real data from Supabase ── */
  const [rooms, setRooms] = useState([])
  const [activities, setActivities] = useState([])
  const [stats, setStats] = useState({ members: 0, rooms: 0, quizzes: 0, messages: 0 })
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [loadingActivities, setLoadingActivities] = useState(true)

  useEffect(() => {
    fetchRooms()
    fetchActivities()
    fetchStats()
  }, [])

  async function fetchRooms() {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('id, name, description, owner:owner_id(full_name, username), created_at')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(6)
      if (error) {
        console.error("Error fetching rooms:", error)
      } else if (data) {
        setRooms(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingRooms(false)
    }
  }

  async function fetchActivities() {
    try {
      const { data, error } = await supabase
        .from('activities')
        .select('id, title, description, event_date:activity_date, location, organizer:created_by(full_name, username), created_at')
        .gte('activity_date', new Date().toISOString())
        .order('activity_date', { ascending: true })
        .limit(6)
      if (error) {
        console.error("Error fetching activities:", error)
      } else if (data) {
        setActivities(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingActivities(false)
    }
  }

  async function fetchStats() {
    try {
      const [membersRes, roomsRes, quizzesRes, msgsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'member'),
        supabase.from('rooms').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('quizzes').select('id', { count: 'exact', head: true }),
        supabase.from('room_messages').select('id', { count: 'exact', head: true }),
      ])
      setStats({
        members: membersRes.count ?? 0,
        rooms: roomsRes.count ?? 0,
        quizzes: quizzesRes.count ?? 0,
        messages: msgsRes.count ?? 0,
      })
    } catch (_) { }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await joinRequestsAPI.create({
        full_name: formData.name,
        email: formData.email,
        reason: formData.reason,
      })
      setSubmitted(true)
      toast.success('تم إرسال طلبك بنجاح! 🎉')
    } catch (err) {
      toast.error(err.message || 'حدث خطأ، حاول مجدداً')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div dir="rtl" className="min-h-screen overflow-x-hidden bg-gradient-to-br from-[#FDF8F3] via-[#F5EDE3] to-[#FDF8F3]" style={{ color: COLORS.espresso[700] }}>

      {/* ═══════════════════════════════════════════════════════
          NAVBAR - Coffee-themed glassmorphism
      ═══════════════════════════════════════════════════════ */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 inset-x-0 z-50 border-b"
        style={{
          backgroundColor: 'rgba(253, 248, 243, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderColor: COLORS.neutral.border,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">

            {/* Logo */}
            <motion.div
              className="flex items-center gap-3 cursor-pointer group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div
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
                    src={logo}
                    alt="Skills Café"
                    className="w-10 h-10 object-contain group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              </div>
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
            </motion.div>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-1">
              {[
                ['#features', 'المميزات'],
                ['#rooms', 'الغرف'],
                ['#activities', 'فعاليات'],
                ['#how', 'كيف يعمل'],
                ['#join', 'انضم'],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="px-4 py-2 rounded-lg text-sm font-medium relative group transition-all duration-300"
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
                  {label}
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 group-hover:w-1/2 transition-all duration-300"
                    style={{ background: `linear-gradient(90deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})` }}
                  />
                </a>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              <a
                href="/auth"
                className="px-5 py-2.5 text-sm font-semibold transition-colors duration-300"
                style={{ color: COLORS.espresso[600] }}
                onMouseEnter={(e) => e.currentTarget.style.color = COLORS.espresso[800]}
                onMouseLeave={(e) => e.currentTarget.style.color = COLORS.espresso[600]}
              >
                تسجيل الدخول
              </a>
              <a
                href="#join"
                className="group relative px-6 py-2.5 rounded-xl text-sm font-bold text-white overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`
                }}
              >
                <span className="relative flex items-center gap-2">
                  انضم الآن
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </a>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-lg transition-colors"
              style={{ color: COLORS.espresso[700] }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = COLORS.neutral.card}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={false}
          animate={menuOpen ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
          className="lg:hidden overflow-hidden"
          style={{
            borderTop: `1px solid ${COLORS.neutral.border}`,
            backgroundColor: COLORS.neutral.card
          }}
        >
          <div className="px-4 py-6 space-y-3">
            {[
              ['#features', 'المميزات'],
              ['#rooms', 'الغرف'],
              ['#activities', 'فعاليات'],
              ['#how', 'كيف يعمل'],
              ['#join', 'انضم'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300"
                style={{ color: COLORS.espresso[600] }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = COLORS.neutral.bg
                  e.currentTarget.style.color = COLORS.espresso[800]
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = COLORS.espresso[600]
                }}
              >
                {label}
              </a>
            ))}
            <div className="pt-4 space-y-3" style={{ borderTop: `1px solid ${COLORS.neutral.border}` }}>
              <a
                href="/auth"
                className="block px-4 py-3 text-center rounded-lg text-sm font-semibold transition-all"
                style={{ color: COLORS.espresso[700], backgroundColor: COLORS.neutral.bg }}
              >
                تسجيل الدخول
              </a>
              <a
                href="#join"
                className="block px-4 py-3 text-center rounded-lg text-sm font-bold text-white transition-all"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`
                }}
              >
                انضم الآن
              </a>
            </div>
          </div>
        </motion.div>
      </motion.nav>

      {/* ═══════════════════════════════════════════════════════
          HERO SECTION - Warm coffee atmosphere
      ═══════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 px-4 sm:px-6 lg:px-8 overflow-hidden">

        {/* Animated Background - Coffee Steam Effect */}
        <div className="absolute inset-0">
          {/* Warm gradient overlays */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${COLORS.accent.gold}15, transparent 70%)`
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 60% 50% at 80% 100%, ${COLORS.espresso[500]}10, transparent 60%)`
            }}
          />

          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `linear-gradient(${COLORS.neutral.border} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.neutral.border} 1px, transparent 1px)`,
              backgroundSize: '4rem 4rem',
              maskImage: 'radial-gradient(ellipse 60% 50% at 50% 50%, black 40%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 60% 50% at 50% 50%, black 40%, transparent 100%)',
            }}
          />
        </div>

        {/* Floating Coffee Beans / Orbs */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-3xl pointer-events-none"
            style={{
              width: 150 + i * 40,
              height: 150 + i * 40,
              background: `radial-gradient(circle, ${[COLORS.accent.gold, COLORS.espresso[500], COLORS.accent.cream][i % 3]}20, transparent)`,
              left: `${10 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -25, 0],
              x: [0, i % 2 === 0 ? 15 : -15, 0],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 7 + i * 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

        <motion.div
          className="relative z-10 max-w-5xl mx-auto text-center"
          style={{ opacity, scale }}
        >
          <motion.div
            initial="hidden"
            animate="show"
            variants={stagger}
            className="space-y-8"
          >
            {/* Main Title */}
            <motion.h1
              variants={fadeUp}
              className="text-5xl sm:text-6xl lg:text-8xl font-black leading-tight"
            >
              <span
                className="inline-block"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.espresso[800]}, ${COLORS.espresso[600]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                𝑾𝒆𝒍𝒄𝒐𝒎𝒆 𝒕𝒐
              </span>
              <br />
              <span
                className="inline-block"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                𝒔𝒌𝒊𝒍𝒍𝒔 𝒄𝒂𝒇𝒆
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="text-xl sm:text-2xl font-light italic max-w-2xl mx-auto"
              style={{ color: COLORS.espresso[500] }}
            >
              Where passion meets talent
            </motion.p>

            {/* Tags */}
            <motion.div
              variants={fadeUp}
              className="flex flex-wrap items-center justify-center gap-4 text-sm uppercase tracking-widest"
              style={{ color: COLORS.espresso[500] }}
            >
              <span className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.category.sage }} />
                Learn
              </span>
              <span className="w-px h-4" style={{ backgroundColor: COLORS.neutral.border }} />
              <span className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.category.teal }} />
                Grow
              </span>
              <span className="w-px h-4" style={{ backgroundColor: COLORS.neutral.border }} />
              <span className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.category.amber }} />
                Impact
              </span>
            </motion.div>

            {/* Description */}
            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
              style={{ color: COLORS.espresso[600] }}
            >
              منصة رقمية تجمع المتعلمين والمبدعين في غرف نقاش متخصصة.<br />
              تبادل المعرفة، ابنِ علاقاتك، وأحدث أثراً حقيقياً.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
            >
              <a
                href="#join"
                className="group relative px-8 py-4 rounded-2xl text-base font-bold text-white overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`
                }}
              >
                <span className="relative flex items-center gap-2">
                  انضم للمجتمع
                  <ArrowRight className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </span>
              </a>
              <a
                href="#rooms"
                className="group px-8 py-4 rounded-2xl text-base font-semibold backdrop-blur-sm transition-all duration-300"
                style={{
                  color: COLORS.espresso[700],
                  border: `2px solid ${COLORS.neutral.border}`,
                  backgroundColor: `${COLORS.neutral.card}99`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = COLORS.espresso[400]
                  e.currentTarget.style.backgroundColor = COLORS.neutral.card
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.neutral.border
                  e.currentTarget.style.backgroundColor = `${COLORS.neutral.card}99`
                }}
              >
                <span className="flex items-center gap-2">
                  استكشف الغرف
                  <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                </span>
              </a>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          STATS SECTION - Coffee-themed cards
      ═══════════════════════════════════════════════════════ */}
      <section
        className="relative py-20 px-4"
        style={{
          borderTop: `1px solid ${COLORS.neutral.border}`,
          borderBottom: `1px solid ${COLORS.neutral.border}`,
          background: `linear-gradient(to bottom, transparent, ${COLORS.neutral.card}40, transparent)`,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { val: stats.members, label: 'عضو نشط', icon: Users, color: COLORS.category.sage },
              { val: stats.rooms, label: 'غرفة متخصصة', icon: MessageSquare, color: COLORS.category.teal },
              { val: stats.quizzes, label: 'اختبار تفاعلي', icon: Zap, color: COLORS.category.amber },
              { val: stats.messages, label: 'رسالة', icon: Send, color: COLORS.accent.gold },
            ].map(({ val, label, icon: Icon, color }) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                className="group relative p-6 rounded-2xl transition-all duration-500"
                style={{
                  backgroundColor: COLORS.neutral.bg,
                  border: `1px solid ${COLORS.neutral.border}`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = color
                  e.currentTarget.style.boxShadow = `0 10px 30px ${color}20`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.neutral.border
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div className="relative">
                  <Icon className="w-5 h-5 mb-3" style={{ color: `${color}99` }} />
                  <div
                    className="text-3xl sm:text-4xl font-black mb-1"
                    style={{ color: COLORS.espresso[800] }}
                  >
                    {val.toLocaleString('ar-EG')}
                  </div>
                  <div className="text-xs sm:text-sm" style={{ color: COLORS.espresso[500] }}>
                    {label}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          FEATURES SECTION - Bento grid with category colors
      ═══════════════════════════════════════════════════════ */}
      <section id="features" className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.span
              variants={fadeUp}
              className="inline-block px-4 py-1.5 rounded-full text-xs font-bold mb-4"
              style={{
                color: COLORS.espresso[700],
                backgroundColor: `${COLORS.accent.gold}15`,
                border: `1px solid ${COLORS.accent.gold}30`,
              }}
            >
              ما الذي يميزنا
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6">
              <span
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[600]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                كل ما تحتاجه
              </span>
              <br />
              <span style={{ color: COLORS.espresso[800] }}>في مكان واحد</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg max-w-2xl mx-auto" style={{ color: COLORS.espresso[600] }}>
              بيئة متكاملة للتعلم والتواصل والنمو — مصممة بعناية لمجتمع المعرفة.
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="group relative p-8 rounded-3xl overflow-hidden"
                style={{
                  backgroundColor: COLORS.neutral.bg,
                  border: `1px solid ${COLORS.neutral.border}`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = color
                  e.currentTarget.style.backgroundColor = `${color}05`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.neutral.border
                  e.currentTarget.style.backgroundColor = COLORS.neutral.bg
                }}
              >
                <div className="relative">
                  {/* Icon */}
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300"
                    style={{ backgroundColor: `${color}15` }}
                  >
                    <Icon className="w-7 h-7" style={{ color }} />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold mb-3" style={{ color: COLORS.espresso[800] }}>
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: COLORS.espresso[600] }}>
                    {desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          ROOMS SECTION
      ═══════════════════════════════════════════════════════ */}
      <section
        id="rooms"
        className="relative py-24 px-4 sm:px-6 lg:px-8"
        style={{
          background: `linear-gradient(to bottom, ${COLORS.neutral.card}30, transparent, ${COLORS.neutral.card}30)`,
        }}
      >
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.span
              variants={fadeUp}
              className="inline-block px-4 py-1.5 rounded-full text-xs font-bold mb-4"
              style={{
                color: COLORS.espresso[700],
                backgroundColor: `${COLORS.category.teal}15`,
                border: `1px solid ${COLORS.category.teal}30`,
              }}
            >
              استكشف المجتمع
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6">
              <span
                style={{
                  background: `linear-gradient(135deg, ${COLORS.category.teal}, ${COLORS.espresso[600]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                غرف النقاش
              </span>
              <br />
              <span style={{ color: COLORS.espresso[800] }}>النشطة</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg max-w-2xl mx-auto" style={{ color: COLORS.espresso[600] }}>
              كل غرفة عالم مستقل من المعرفة والنقاش الحقيقي.
            </motion.p>
          </motion.div>

          {loadingRooms ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin" style={{ color: COLORS.espresso[500] }} />
            </div>
          ) : rooms.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
              style={{ color: COLORS.espresso[600] }}
            >
              <p>لا توجد غرف متاحة حالياً — كن أول من يطلب فتح غرفة!</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room, i) => {
                const categoryColors = [COLORS.category.teal, COLORS.category.sage, COLORS.category.amber]
                const roomColor = categoryColors[i % categoryColors.length]
                const ownerName = room.owner?.full_name || room.owner?.username || 'المشرف'

                return (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                    className="group relative p-6 rounded-3xl overflow-hidden cursor-pointer"
                    style={{
                      backgroundColor: COLORS.neutral.bg,
                      border: `1px solid ${COLORS.neutral.border}`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = roomColor
                      e.currentTarget.style.backgroundColor = `${roomColor}05`
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = COLORS.neutral.border
                      e.currentTarget.style.backgroundColor = COLORS.neutral.bg
                    }}
                  >
                    <div className="relative">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        
                        <span
                          className="px-3 py-1.5 rounded-full text-[10px] font-bold flex items-center gap-1.5"
                          style={{ backgroundColor: `${roomColor}15`, color: roomColor }}
                        >
                          {room.is_private ? '🔒 خاصة' : '🔓 عامة'}
                        </span>
                      </div>

                      {/* Content */}
                      <h3 className="text-xl font-bold mb-2 line-clamp-1" style={{ color: COLORS.espresso[800] }}>
                        {room.name}
                      </h3>
                      <p className="text-sm leading-relaxed line-clamp-2 mb-4" style={{ color: COLORS.espresso[600] }}>
                        {room.description || 'لا يوجد وصف'}
                      </p>

                      {/* Footer */}
                      <div
                        className="flex items-center justify-between text-xs pt-4"
                        style={{
                          borderTop: `1px solid ${COLORS.neutral.border}`,
                          color: COLORS.espresso[500],
                        }}
                      >
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          غرفة نقاش
                        </span>
                        <span className="truncate max-w-[120px]">{ownerName}</span>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          ACTIVITIES SECTION
      ═══════════════════════════════════════════════════════ */}
      <section id="activities" className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.span
              variants={fadeUp}
              className="inline-block px-4 py-1.5 rounded-full text-xs font-bold mb-4"
              style={{
                color: COLORS.espresso[700],
                backgroundColor: `${COLORS.category.sage}15`,
                border: `1px solid ${COLORS.category.sage}30`,
              }}
            >
              فعاليات قادمة
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6">
              <span
                style={{
                  background: `linear-gradient(135deg, ${COLORS.category.sage}, ${COLORS.espresso[600]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                انضم إلى
              </span>
              <br />
              <span style={{ color: COLORS.espresso[800] }}>فعالياتنا التفاعلية</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg max-w-2xl mx-auto" style={{ color: COLORS.espresso[600] }}>
              ورش عمل، منافسات، ولقاءات مباشرة مع خبراء في مختلف المجالات.
            </motion.p>
          </motion.div>

          {loadingActivities ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin" style={{ color: COLORS.espresso[500] }} />
            </div>
          ) : activities.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
              style={{ color: COLORS.espresso[600] }}
            >
              <p>لا توجد فعاليات قادمة حالياً — ترقبوا الإعلانات!</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activities.map((activity, i) => {
                const categoryColors = [COLORS.category.sage, COLORS.category.amber, COLORS.accent.gold]
                const activityColor = categoryColors[i % categoryColors.length]
                const eventDate = new Date(activity.event_date)
                const organizerName = activity.organizer?.full_name || activity.organizer?.username || 'المنظم'

                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ y: -8 }}
                    className="group relative p-6 rounded-3xl overflow-hidden cursor-pointer"
                    style={{
                      backgroundColor: COLORS.neutral.bg,
                      border: `1px solid ${COLORS.neutral.border}`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = activityColor
                      e.currentTarget.style.backgroundColor = `${activityColor}05`
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = COLORS.neutral.border
                      e.currentTarget.style.backgroundColor = COLORS.neutral.bg
                    }}
                  >
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div
                          className="w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
                          style={{ backgroundColor: `${activityColor}15` }}
                        >
                          <Calendar className="w-7 h-7" style={{ color: activityColor }} />
                        </div>
                        <span
                          className="px-3 py-1.5 rounded-full text-[10px] font-bold"
                          style={{ backgroundColor: `${activityColor}15`, color: activityColor }}
                        >
                          {eventDate.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold mb-2 line-clamp-1" style={{ color: COLORS.espresso[800] }}>
                        {activity.title}
                      </h3>
                      <p className="text-sm leading-relaxed line-clamp-2 mb-4" style={{ color: COLORS.espresso[600] }}>
                        {activity.description || 'لا يوجد وصف'}
                      </p>

                      <div
                        className="flex items-center justify-between text-xs pt-4"
                        style={{
                          borderTop: `1px solid ${COLORS.neutral.border}`,
                          color: COLORS.espresso[500],
                        }}
                      >
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          {activity.location || 'أونلاين'}
                        </span>
                        <span className="truncate max-w-[120px]">{organizerName}</span>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          HOW IT WORKS - Modern timeline
      ═══════════════════════════════════════════════════════ */}
      <section
        id="how"
        className="relative py-24 px-4 sm:px-6 lg:px-8"
        style={{
          background: `linear-gradient(to bottom, ${COLORS.neutral.card}30, transparent, ${COLORS.neutral.card}30)`,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-20"
          >
            <motion.span
              variants={fadeUp}
              className="inline-block px-4 py-1.5 rounded-full text-xs font-bold mb-4"
              style={{
                color: COLORS.espresso[700],
                backgroundColor: `${COLORS.accent.gold}15`,
                border: `1px solid ${COLORS.accent.gold}30`,
              }}
            >
              ثلاث خطوات فقط
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-black">
              <span
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[600]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                كيف تنضم؟
              </span>
            </motion.h2>
          </motion.div>

          <div className="relative">
            {/* Connection Line */}
            <div
              className="absolute top-20 left-0 right-0 h-0.5 hidden md:block"
              style={{
                background: `linear-gradient(90deg, transparent, ${COLORS.accent.gold}50, transparent)`,
              }}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {steps.map(({ title, desc, icon: Icon }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="relative text-center group"
                >
                  {/* Icon Container */}
                  <div className="relative mb-6">
                    <div
                      className="w-20 h-20 mx-auto rounded-3xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300"
                      style={{
                        backgroundColor: `${COLORS.accent.gold}15`,
                        border: `1px solid ${COLORS.accent.gold}30`,
                      }}
                    >
                      <Icon className="w-9 h-9" style={{ color: COLORS.accent.gold }} />
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold mb-3" style={{ color: COLORS.espresso[800] }}>
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: COLORS.espresso[600] }}>
                    {desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          JOIN FORM
      ═══════════════════════════════════════════════════════ */}
      <section id="join" className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-12"
          >
            <motion.span
              variants={fadeUp}
              className="inline-block px-4 py-1.5 rounded-full text-xs font-bold mb-4"
              style={{
                color: COLORS.espresso[700],
                backgroundColor: `${COLORS.accent.gold}15`,
                border: `1px solid ${COLORS.accent.gold}30`,
              }}
            >
              ابدأ رحلتك
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-black mb-4">
              <span
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[600]})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                انضم إلى المجتمع
              </span>
            </motion.h2>
            <motion.p variants={fadeUp} style={{ color: COLORS.espresso[600] }}>
              أرسل طلبك وسنتواصل معك خلال 24 ساعة.
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative p-8 sm:p-10 rounded-3xl backdrop-blur-xl"
            style={{
              backgroundColor: COLORS.neutral.bg,
              border: `1px solid ${COLORS.neutral.border}`,
            }}
          >
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div
                  className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${COLORS.category.sage}15` }}
                >
                  <div className="text-5xl">🎉</div>
                </div>
                <h3 className="text-2xl font-bold mb-3" style={{ color: COLORS.espresso[800] }}>
                  طلبك في الطريق!
                </h3>
                <p className="leading-relaxed" style={{ color: COLORS.espresso[600] }}>
                  استلمنا طلبك بنجاح. سيراجعه فريقنا ويرسل لك بيانات الدخول على بريدك الإلكتروني قريباً.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {[
                  { label: 'الاسم الكامل', field: 'name', type: 'text', placeholder: 'أدخل اسمك الكامل', dir: 'rtl' },
                  { label: 'البريد الإلكتروني', field: 'email', type: 'email', placeholder: 'example@email.com', dir: 'ltr' },
                ].map(({ label, field, type, placeholder, dir }) => (
                  <div key={field}>
                    <label className="block text-sm font-bold mb-2" style={{ color: COLORS.espresso[700] }}>
                      {label}
                    </label>
                    <input
                      required
                      type={type}
                      dir={dir}
                      placeholder={placeholder}
                      value={formData[field]}
                      onChange={e => setFormData({ ...formData, [field]: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all duration-300"
                      style={{
                        backgroundColor: COLORS.neutral.card,
                        border: `1px solid ${COLORS.neutral.border}`,
                        color: COLORS.espresso[800],
                      }}
                      onFocus={(e) => e.currentTarget.style.borderColor = COLORS.accent.gold}
                      onBlur={(e) => e.currentTarget.style.borderColor = COLORS.neutral.border}
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: COLORS.espresso[700] }}>
                    لماذا تريد الانضمام؟
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.reason}
                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="أخبرنا عن اهتماماتك وما الذي تأمل في إضافته للمجتمع..."
                    className="w-full px-4 py-3.5 rounded-xl text-sm resize-none leading-relaxed outline-none transition-all duration-300"
                    style={{
                      backgroundColor: COLORS.neutral.card,
                      border: `1px solid ${COLORS.neutral.border}`,
                      color: COLORS.espresso[800],
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = COLORS.accent.gold}
                    onBlur={(e) => e.currentTarget.style.borderColor = COLORS.neutral.border}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="group relative w-full py-4 rounded-xl text-base font-bold text-white overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
                  style={{
                    background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`
                  }}
                >
                  <span className="relative flex items-center justify-center gap-2">
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        جارٍ الإرسال...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        إرسال الطلب
                      </>
                    )}
                  </span>
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════ */}
      <footer
        className="relative px-4 sm:px-6 lg:px-8 py-12"
        style={{
          borderTop: `1px solid ${COLORS.neutral.border}`,
          background: `linear-gradient(to bottom, transparent, ${COLORS.neutral.card}30)`,
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div className="text-center md:text-right">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-xl overflow-hidden p-0.5"
                  style={{
                    background: `linear-gradient(135deg, ${COLORS.accent.gold}40, ${COLORS.espresso[500]}40)`
                  }}
                >
                  <div
                    className="w-full h-full rounded-xl flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: COLORS.neutral.bg }}
                  >
                    <img src={logo} alt="Skills Café" className="w-8 h-8 object-contain" />
                  </div>
                </div>
                <div>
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
              </div>
              <p className="text-xs italic" style={{ color: COLORS.espresso[500] }}>
                Where passion meets talent
              </p>
            </div>

            {/* Social Links */}
            <div className="text-center">
              <h4 className="text-sm font-bold mb-4" style={{ color: COLORS.espresso[700] }}>
                تابعنا
              </h4>
              <div className="flex items-center justify-center gap-4">
                {/* Instagram */}
                <a
                  href="https://www.instagram.com/skillscafe32/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-110"
                  style={{
                    backgroundColor: COLORS.neutral.card,
                    border: `1px solid ${COLORS.neutral.border}`,
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#E1306C'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = COLORS.neutral.border}
                >
                  <svg
                    className="w-5 h-5 transition-colors duration-300"
                    style={{ color: COLORS.espresso[600] }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#E1306C'}
                    onMouseLeave={(e) => e.currentTarget.style.color = COLORS.espresso[600]}
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                {/* Facebook */}
                <a
                  href="https://www.facebook.com/1043685188834064"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-110"
                  style={{
                    backgroundColor: COLORS.neutral.card,
                    border: `1px solid ${COLORS.neutral.border}`,
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1877F2'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = COLORS.neutral.border}
                >
                  <svg
                    className="w-5 h-5 transition-colors duration-300"
                    style={{ color: COLORS.espresso[600] }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#1877F2'}
                    onMouseLeave={(e) => e.currentTarget.style.color = COLORS.espresso[600]}
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>
              <p className="mt-3 text-xs" style={{ color: COLORS.espresso[500] }}>
                انضم لمجتمعنا على السوشيال ميديا
              </p>
            </div>

            {/* CTA */}
            <div className="text-center md:text-left">
              <h4 className="text-sm font-bold mb-4" style={{ color: COLORS.espresso[700] }}>
                ابدأ الآن
              </h4>
              <a
                href="#join"
                className="inline-block px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-lg hover:shadow-xl"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`
                }}
              >
                انضم للمجتمع
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}