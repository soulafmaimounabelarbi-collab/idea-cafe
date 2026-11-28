import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { isSupabaseConfigured } from './services/supabaseClient'

import Landing         from './pages/Landing'
import Auth            from './pages/Auth'
import AdminDashboard  from './pages/AdminDashboard'
import MemberDashboard from './pages/MemberDashboard'
import RoomDetails     from './pages/RoomDetails'
import Loader          from './components/common/Loader'
import SplashScreen    from './components/common/SplashScreen'
import { AlertTriangle, Settings } from 'lucide-react'

/* ─── Setup warning banner ─────────────────────────────── */
function SetupBanner() {
  if (isSupabaseConfigured) return null
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-brand-500 text-white px-4 py-3 flex items-center justify-center gap-3 text-sm font-bold shadow-lg">
      <AlertTriangle size={18} className="shrink-0" />
      <span>
        لم يتم تكوين Supabase بعد — أنشئ ملف{' '}
        <code className="bg-white/20 px-1.5 py-0.5 rounded font-mono text-xs">frontend/.env</code>
        {' '}وأضف{' '}
        <code className="bg-white/20 px-1.5 py-0.5 rounded font-mono text-xs">VITE_SUPABASE_URL</code>
        {' '}و{' '}
        <code className="bg-white/20 px-1.5 py-0.5 rounded font-mono text-xs">VITE_SUPABASE_ANON_KEY</code>
      </span>
      <Settings size={16} className="shrink-0 animate-spin" style={{ animationDuration: '3s' }} />
    </div>
  )
}

/* ─── Route guards ─────────────────────────────────────── */
function PrivateRoute({ children, adminOnly = false }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <Loader fullScreen />
  if (!user)   return <Navigate to="/auth" replace />
  if (adminOnly && profile?.role !== 'admin') return <Navigate to="/dashboard" replace />
  return children
}

function PublicOnly({ children }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <Loader fullScreen />
  if (user) {
    // Send to the right dashboard based on role
    const dest = profile?.role === 'admin' ? '/admin' : '/dashboard'
    return <Navigate to={dest} replace />
  }
  return children
}

/* ─── App shell ────────────────────────────────────────── */
function AppRoutes() {
  return (
    <>
      <SetupBanner />
      <Routes>
        <Route path="/"          element={<Landing />} />
        <Route path="/auth"      element={<PublicOnly><Auth /></PublicOnly>} />
        <Route path="/admin"     element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><MemberDashboard /></PrivateRoute>} />
        <Route path="/rooms/:id" element={<PrivateRoute><RoomDetails /></PrivateRoute>} />
        <Route path="*"          element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false)

  return (
    <>
      <AnimatePresence>
        {!splashDone && (
          <SplashScreen key="splash" onComplete={() => setSplashDone(true)} />
        )}
      </AnimatePresence>

      {splashDone && (
        <BrowserRouter>
          <AuthProvider>
            <SocketProvider>
              <AppRoutes />
              <Toaster
                position="top-center"
                toastOptions={{
                  duration: 3500,
                  style: {
                    fontFamily: 'Cairo, sans-serif',
                    fontSize:   '14px',
                    direction:  'rtl',
                  },
                }}
              />
            </SocketProvider>
          </AuthProvider>
        </BrowserRouter>
      )}
    </>
  )
}
