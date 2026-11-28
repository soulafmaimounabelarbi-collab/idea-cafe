import { supabase } from './supabaseClient'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const authHeaders = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
  }
}

const handleRes = async (res) => {
  if (!res.ok) {
    const msg = await res.text()
    throw new Error(msg || 'Request failed')
  }
  return res.json()
}

/* ─── Join Requests ─────────────────────────────────────────────────── */
export const joinRequestsAPI = {
  create: (data) =>
    fetch(`${BASE}/api/join-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleRes),

  getAll: async () => {
    const headers = await authHeaders()
    return fetch(`${BASE}/api/join-requests`, { headers }).then(handleRes)
  },

  approve: async (id) => {
    const headers = await authHeaders()
    return fetch(`${BASE}/api/join-requests/${id}/approve`, { method: 'POST', headers }).then(handleRes)
  },

  reject: async (id) => {
    const headers = await authHeaders()
    return fetch(`${BASE}/api/join-requests/${id}/reject`, { method: 'POST', headers }).then(handleRes)
  },
}

/* ─── Rooms ──────────────────────────────────────────────────────────── */
export const roomsAPI = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*, owner:owner_id(username, full_name)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  getPending: async () => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*, owner:owner_id(username, full_name)')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  getById: async (id) => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*, owner:owner_id(username, full_name), room_content(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  create: async (payload) => {
    const { data, error } = await supabase.from('rooms').insert([payload]).select().single()
    if (error) throw error
    return data
  },

  updateStatus: async (id, status) => {
    const { data, error } = await supabase.from('rooms').update({ status }).eq('id', id).select().single()
    if (error) throw error
    return data
  },
}

/* ─── Messages ───────────────────────────────────────────────────────── */
export const messagesAPI = {
  getRoomMessages: async (roomId) => {
    const { data, error } = await supabase
      .from('room_messages')
      .select('*, sender:sender_id(username, full_name)')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data
  },
}

/* ─── Announcements ──────────────────────────────────────────────────── */
export const announcementsAPI = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*, author:created_by(username)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  create: async (payload) => {
    const { data, error } = await supabase.from('announcements').insert([payload]).select().single()
    if (error) throw error
    return data
  },
}

/* ─── Activities ─────────────────────────────────────────────────────── */
export const activitiesAPI = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .order('activity_date', { ascending: true })
    if (error) throw error
    return data
  },
}

/* ─── Notifications ──────────────────────────────────────────────────── */
export const notificationsAPI = {
  getMyNotifications: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30)
    if (error) throw error
    return data
  },
  markRead: async (id) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id)
  },
}
