import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const logo = '/assets/photo_2026-07-01_01-13-37-removebg-preview.png'

/* ─── Skills Café token system ─── */
const COLORS = {
  ink: '#2B1810',
  espresso: '#6B3E20',
  clay: '#A0603A',
  gold: '#D9A05B',
  cream: '#FBF4EB',
  line: '#E4D3C1',
}

const FONT_DISPLAY = "'Fraunces', serif"
const FONT_BODY = "'Inter', sans-serif"
const FONT_AR = "'Tajawal', sans-serif"

/* ── Cup fills as the page loads ── */
function CupLoader({ progress }) {
  const fillTop = 88 - (88 - 34) * (progress / 100)

  return (
    <svg width="72" height="72" viewBox="0 0 120 120" role="img" aria-label="Loading">
      <defs>
        <clipPath id="cupInterior">
          <path d="M30 34 L90 34 L86 88 Q60 96 34 88 Z" />
        </clipPath>
      </defs>

      {/* liquid fill, clipped to the cup's interior */}
      <g clipPath="url(#cupInterior)">
        <motion.rect
          x="28"
          width="64"
          height="60"
          fill={COLORS.gold}
          initial={{ y: 88 }}
          animate={{ y: fillTop }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </g>

      {/* cup outline */}
      <path
        d="M30 34 L90 34 L86 88 Q60 96 34 88 Z"
        fill="none"
        stroke={COLORS.ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* handle */}
      <path
        d="M88 44 Q104 44 104 58 Q104 72 88 72"
        fill="none"
        stroke={COLORS.ink}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* saucer */}
      <ellipse cx="58" cy="100" rx="34" ry="4" fill="none" stroke={COLORS.line} strokeWidth="2" />

      {/* steam curl, only while brewing */}
      {progress < 100 && (
        <motion.path
          d="M52 30 Q48 22 54 16 Q60 10 56 4"
          fill="none"
          stroke={COLORS.line}
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ opacity: 0.2, pathLength: 0.6 }}
          animate={{ opacity: [0.2, 0.7, 0.2], y: [0, -3, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </svg>
  )
}

/* ── Splash Screen ── */
export default function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setTimeout(onComplete, 500)
          return 100
        }
        return prev + 10
      })
    }, 150)
    return () => clearInterval(interval)
  }, [onComplete])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: COLORS.cream,
      }}
    >
      <div style={{ textAlign: 'center', padding: '0 1.5rem' }}>
        {/* Logo */}
        {/* Logo */}
        <motion.img
          src={logo}
          alt="Skills Café"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            /* width: 500,
            height: 500, */
            margin: '0 auto 0', // Changed from '0 auto 1.5rem'
            objectFit: 'contain',
            display: 'block',
          }}
        />





        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          style={{
            fontFamily: FONT_BODY,
            color: COLORS.espresso,
            fontStyle: 'italic',
            fontSize: 'clamp(0.875rem, 2vw, 1rem)',
            margin: '0 0 2rem',
          }}
        >
          Where passion meets talent
        </motion.p>

        {/* Cup loader + label */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.4 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}
        >
          <CupLoader progress={progress} />

          <div
            dir="rtl"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontFamily: FONT_AR,
            }}
          >
            <span style={{ fontSize: '0.75rem', color: COLORS.espresso }}>
              {progress < 100 ? 'جارٍ التحميل' : 'مرحباً بك'}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 500,
                color: COLORS.clay,
                fontFamily: FONT_BODY,
              }}
            >
              {progress}%
            </span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
