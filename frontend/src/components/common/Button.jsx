import { motion } from 'framer-motion'

const variants = {
  primary:   'bg-brand-500 hover:bg-brand-600 text-white shadow',
  secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-800',
  outline:   'border-2 border-brand-500 text-brand-600 hover:bg-brand-50',
  danger:    'bg-red-500 hover:bg-red-600 text-white',
  success:   'bg-emerald-500 hover:bg-emerald-600 text-white',
  ghost:     'text-slate-600 hover:bg-slate-100',
}

const sizes = {
  xs: 'px-3 py-1 text-xs',
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3 text-base',
}

export default function Button({
  children,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  onClick,
  type     = 'button',
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading

  return (
    <motion.button
      whileHover={{ scale: isDisabled ? 1 : 1.02 }}
      whileTap={  { scale: isDisabled ? 1 : 0.97 }}
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`
        font-semibold rounded-xl transition-all duration-150
        disabled:opacity-50 disabled:cursor-not-allowed
        inline-flex items-center justify-center gap-2
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...rest}
    >
      {loading
        ? <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />جاري...</>
        : children}
    </motion.button>
  )
}
