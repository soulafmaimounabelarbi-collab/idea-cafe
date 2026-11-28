import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { supabase } from '../services/supabaseClient'
import toast from 'react-hot-toast'

const SocketContext = createContext({})

export const SocketProvider = ({ children }) => {
  const [socket, setSocket]       = useState(null)
  const [connected, setConnected] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) {
      socket?.disconnect()
      setSocket(null)
      setConnected(false)
      return
    }

    let s
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      s = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
        auth: { token: session?.access_token },
        transports: ['websocket', 'polling'],
      })

      s.on('connect',    () => setConnected(true))
      s.on('disconnect', () => setConnected(false))
      s.on('notification:new', (n) =>
        toast(n.message, { icon: n.type === 'success' ? '✅' : 'ℹ️', duration: 4000 })
      )
      s.on('error', (err) => toast.error(err.message || 'خطأ في الاتصال'))

      setSocket(s)
    })()

    return () => s?.disconnect()
  }, [user])

  const emit = (event, data) => socket?.connected && socket.emit(event, data)

  return (
    <SocketContext.Provider value={{
      socket, connected,
      joinRoom:          (roomId)               => emit('room:join',         { roomId }),
      leaveRoom:         (roomId)               => emit('room:leave',        { roomId }),
      sendRoomMessage:   (roomId, message)      => emit('room:send_message', { roomId, message }),
      sendDirectMessage: (receiverId, message)  => emit('direct:send_message', { receiverId, message }),
    }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
