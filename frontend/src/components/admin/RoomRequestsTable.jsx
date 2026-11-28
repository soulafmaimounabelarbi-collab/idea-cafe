import { useEffect, useState } from 'react'
import { roomsAPI } from '../../services/api'
import Button from '../common/Button'
import Loader from '../common/Loader'
import toast from 'react-hot-toast'
import { CheckCircle, XCircle, RefreshCw, DoorOpen } from 'lucide-react'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'

export default function RoomRequestsTable() {
  const [rooms, setRooms]   = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy]       = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const data = await roomsAPI.getPending()
      setRooms(data || [])
    } catch {
      toast.error('فشل تحميل طلبات الغرف')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id, status) => {
    setBusy(id)
    try {
      await roomsAPI.updateStatus(id, status)
      toast.success(status === 'approved' ? 'تمت الموافقة على الغرفة' : 'تم رفض طلب الغرفة')
      load()
    } catch {
      toast.error('فشلت العملية')
    } finally {
      setBusy(null)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="card overflow-hidden p-0">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-900">طلبات الغرف</h2>
          <p className="text-sm text-slate-400">{rooms.length} طلب معلّق</p>
        </div>
        <button onClick={load} className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400">
          <RefreshCw size={16} />
        </button>
      </div>

      {rooms.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <DoorOpen size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">لا توجد طلبات غرف معلّقة</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wide">
              <tr>
                {['اسم الغرفة', 'صاحب الطلب', 'الوصف', 'التاريخ', 'إجراء'].map(h => (
                  <th key={h} className="px-5 py-3 text-right whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rooms.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{r.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{r.owner?.username || '—'}</td>
                  <td className="px-5 py-3.5 text-slate-400 max-w-[200px]">
                    <p className="truncate" title={r.description}>{r.description}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                    {format(new Date(r.created_at), 'dd/MM/yyyy', { locale: ar })}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-1.5">
                      <Button size="xs" variant="success" loading={busy === r.id} disabled={!!busy} onClick={() => updateStatus(r.id, 'approved')}>
                        <CheckCircle size={13} /> قبول
                      </Button>
                      <Button size="xs" variant="danger" loading={busy === r.id} disabled={!!busy} onClick={() => updateStatus(r.id, 'rejected')}>
                        <XCircle size={13} /> رفض
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
