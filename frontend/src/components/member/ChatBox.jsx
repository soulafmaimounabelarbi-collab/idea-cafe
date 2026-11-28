import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import { messagesAPI } from '../../services/api'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'

export default function ChatBox({ roomId }) {
  const { profile }            = useAuth()
  const { socket, sendRoomMessage } = useSocket()
  const [messages, setMessages] = useState([])
  const [text, setText]         = useState('')
  const [typing, setTyping]     = useState(false)
  const bottomRef               = useRef(null)

  /* Load history */
  useEffect(() => {
    if (!roomId) return
    messagesAPI.getRoomMessages(roomId).then(setMessages).catch(console.error)
  }, [roomId])

  /* Socket listeners */
  useEffect(() => {
    if (!socket) return

    socket.on('room:message', (msg) => {
      setMessages(p => [...p, msg])
    })
    socket.on('room:typing', ({ username, isTyping }) => {
      setTyping(isTyping ? username : false)
    })

    return () => {
      socket.off('room:message')
      socket.off('room:typing')
    }
  }, [socket])

  /* Auto-scroll */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = () => {
    if (!text.trim()) return
    sendRoomMessage(roomId, text.trim())
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const isMe = (msg) => msg.sender_id === profile?.id

  return (
    <div className="flex flex-col h-[500px] bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center text-slate-300 text-sm">
            لا توجد رسائل بعد. كن أول من يتحدث!
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={msg.id || i} className={`flex ${isMe(msg) ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
              isMe(msg) ? 'bg-brand-500 text-white rounded-tr-sm' : 'bg-slate-100 text-slate-800 rounded-tl-sm'
            }`}>
              {!isMe(msg) && (
                <p className="text-xs font-bold mb-1 text-slate-500">
                  {msg.sender?.username || 'مجهول'}
                </p>
              )}
              <p className="text-sm leading-relaxed">{msg.content || msg.message}</p>
              <p className={`text-xs mt-1 ${isMe(msg) ? 'text-brand-200' : 'text-slate-400'}`}>
                {format(new Date(msg.created_at), 'HH:mm', { locale: ar })}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Typing indicator */}
      {typing && (
        <p className="px-4 py-1 text-xs text-slate-400 animate-pulse">
          {typing} يكتب...
        </p>
      )}

      {/* Input */}
      <div className="border-t border-slate-100 p-3 flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="اكتب رسالتك..."
          className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
        />
        <button
          onClick={send}
          disabled={!text.trim()}
          className="w-10 h-10 bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors shrink-0"
        >
          <Send size={16} className="rtl-flip" />
        </button>
      </div>
    </div>
  )
}
