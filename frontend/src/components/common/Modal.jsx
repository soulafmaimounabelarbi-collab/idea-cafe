import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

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

const widths = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
  xl: 'max-w-6xl'
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ═══ Backdrop with Coffee Steam Effect ═══ */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{
              background: `radial-gradient(ellipse at center, ${COLORS.espresso[900]}dd, ${COLORS.neutral.darkBg}ee)`,
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
          >
            {/* Animated Coffee Steam Orbs */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full blur-3xl pointer-events-none"
                style={{
                  width: 200 + i * 50,
                  height: 200 + i * 50,
                  background: `radial-gradient(circle, ${COLORS.accent.gold}10, transparent)`,
                  left: `${20 + i * 30}%`,
                  top: `${30 + i * 20}%`,
                }}
                animate={{
                  y: [0, -20, 0],
                  x: [0, i % 2 === 0 ? 10 : -10, 0],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 4 + i,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </motion.div>

          {/* ═══ Modal Container ═══ */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{
                duration: 0.3,
                ease: [0.22, 1, 0.36, 1] // Custom easing for smooth feel
              }}
              className={`rounded-3xl shadow-2xl w-full ${widths[size]} max-h-[90vh] flex flex-col overflow-hidden relative`}
              style={{
                backgroundColor: COLORS.neutral.bg,
                border: `1px solid ${COLORS.neutral.border}`,
              }}
            >
              {/* Decorative Top Border */}
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{
                  background: `linear-gradient(90deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]}, ${COLORS.accent.gold})`,
                }}
              />

              {/* ═══ Header ═══ */}
              <div
                className="flex items-center justify-between px-6 py-5 relative"
                style={{
                  borderBottom: `1px solid ${COLORS.neutral.border}`,
                  background: `linear-gradient(to bottom, ${COLORS.neutral.card}40, transparent)`,
                }}
              >
                <h2
                  className="text-xl sm:text-2xl font-black"
                  style={{
                    background: `linear-gradient(135deg, ${COLORS.espresso[800]}, ${COLORS.espresso[600]})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {title}
                </h2>

                {/* Close Button */}
                <motion.button
                  onClick={onClose}
                  whileHover={{ scale: 1.05, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-xl transition-all duration-300"
                  style={{
                    color: COLORS.espresso[600],
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = COLORS.espresso[800]
                    e.currentTarget.style.backgroundColor = COLORS.neutral.card
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = COLORS.espresso[600]
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* ═══ Content ═══ */}
              <div
                className="overflow-y-auto flex-1 p-6 custom-scrollbar"
                style={{ color: COLORS.espresso[700] }}
              >
                {children}
              </div>

              {/* Decorative Bottom Gradient */}
              <div
                className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
                style={{
                  background: `linear-gradient(to top, ${COLORS.neutral.bg}, transparent)`,
                }}
              />
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}