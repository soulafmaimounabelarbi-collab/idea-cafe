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

export default function Loader({ fullScreen = false, text = 'جاري التحميل...', variant = 'default' }) {

  /* ─── Coffee Cup Spinner ─── */
  const coffeeCupSpinner = (
    <div className="relative w-16 h-16">
      {/* Cup */}
      <motion.div
        className="absolute inset-0 rounded-lg"
        style={{
          border: `3px solid ${COLORS.neutral.border}`,
          borderTopColor: COLORS.accent.gold,
        }}
        animate={{ rotate: 360 }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear'
        }}
      />

      {/* Steam Animation */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-1 h-3 rounded-full"
            style={{ backgroundColor: `${COLORS.accent.gold}60` }}
            animate={{
              y: [0, -8, 0],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>

      {/* Coffee Level */}
      <motion.div
        className="absolute bottom-2 left-2 right-2 rounded"
        style={{ backgroundColor: COLORS.espresso[500] }}
        animate={{
          height: ['20%', '60%', '20%'],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />
    </div>
  )

  /* ─── Simple Gradient Spinner ─── */
  const gradientSpinner = (
    <motion.div
      className="w-12 h-12 rounded-full"
      style={{
        background: `conic-gradient(from 0deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]}, ${COLORS.accent.gold})`,
      }}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: 'linear'
      }}
    >
      <div
        className="w-full h-full rounded-full m-0.5"
        style={{ backgroundColor: COLORS.neutral.bg }}
      />
    </motion.div>
  )

  /* ─── Dots Spinner ─── */
  const dotsSpinner = (
    <div className="flex items-center gap-2">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-3 h-3 rounded-full"
          style={{
            background: `linear-gradient(135deg, ${COLORS.accent.gold}, ${COLORS.espresso[500]})`,
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.15,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  )

  /* ─── Select Spinner Variant ─── */
  const getSpinner = () => {
    switch (variant) {
      case 'coffee':
        return coffeeCupSpinner
      case 'dots':
        return dotsSpinner
      case 'gradient':
      default:
        return gradientSpinner
    }
  }

  /* ─── Spinner Container ─── */
  const spinnerContent = (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center gap-4"
    >
      {getSpinner()}

      {text && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-sm font-semibold"
          style={{ color: COLORS.espresso[600] }}
        >
          {text}
        </motion.p>
      )}
    </motion.div>
  )

  /* ─── Full Screen Variant ─── */
  if (fullScreen) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{
          background: `radial-gradient(ellipse at center, ${COLORS.neutral.bg}f5, ${COLORS.neutral.card}f5)`,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        {/* Animated Background Orbs */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-3xl pointer-events-none"
            style={{
              width: 200 + i * 80,
              height: 200 + i * 80,
              background: `radial-gradient(circle, ${[COLORS.accent.gold, COLORS.espresso[500], COLORS.accent.cream][i]}15, transparent)`,
              left: `${20 + i * 25}%`,
              top: `${30 + i * 15}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, i % 2 === 0 ? 20 : -20, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 5 + i,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

        {spinnerContent}
      </motion.div>
    )
  }

  /* ─── Inline Variant ─── */
  return (
    <div className="flex items-center justify-center py-16">
      {spinnerContent}
    </div>
  )
}