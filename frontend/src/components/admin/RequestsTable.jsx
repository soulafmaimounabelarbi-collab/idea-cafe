import { useEffect, useState } from 'react'
import { joinRequestsAPI } from '../../services/api'
import Button from '../common/Button'
import Loader from '../common/Loader'
import toast from 'react-hot-toast'
import { CheckCircle, XCircle, Mail, Phone, Clock, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'

const STATUS = {
  pending:  <span className="badge-pending">قيد الانتظار</span>,
  approved: <span className="badge-approved">مقبول</span>,
  rejected: <span className="badge-rejected">مرفوض</span>,
}

export default function RequestsTable() {
  const [requests, setRequests]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [busy, setBusy]           = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const data = await joinRequestsAPI.getAll()
      setRequests(Array.isArray(data) ? data : [])
    } catch {
      toast.error('فشل تحميل الطلبات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const approve = async (id) => {
    setBusy(id)
    try {
      await joinRequestsAPI.approve(id)
      toast.success('تمت الموافقة وإرسال بيانات الدخول بالبريد')
      load()
    } catch (e) {
      toast.error(e.message || 'فشلت عملية الموافقة')
    } finally {
      setBusy(null)
    }
  }

  const reject = async (id) => {
    if (!confirm('هل أنت متأكد من رفض هذا الطلب؟')) return
    setBusy(id)
    try {
      await joinRequestsAPI.reject(id)
      toast.success('تم رفض الطلب')
      load()
    } catch {
      toast.error('فشلت عملية الرفض')
    } finally {
      setBusy(null)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="card overflow-hidden p-0">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-900">طلبات الانضمام</h2>
          <p className="text-sm text-slate-400">{requests.length} طلب</p>
        </div>
        <button onClick={load} className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400">
          <RefreshCw size={16} />
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <Clock size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">لا توجد طلبات حالياً</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wide">
              <tr>
                {['الاسم', 'البريد', 'الهاتف', 'السبب', 'التاريخ', 'الحالة', 'إجراء'].map(h => (
                  <th key={h} className="px-5 py-3 text-right whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {requests.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-slate-800 whitespace-nowrap">{r.full_name}</td>
                  <td className="px-5 py-3.5 text-slate-500">
                    <a href={`mailto:${r.email}`} className="flex items-center gap-1 hover:text-brand-600">
                      <Mail size={13} />{r.email}
                    </a>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400">
                    {r.phone
                      ? <span className="flex items-center gap-1"><Phone size={13} />{r.phone}</span>
                      : '—'
                    }
                  </td>
                  <td className="px-5 py-3.5 text-slate-500 max-w-[200px]">
                    <p className="truncate" title={r.reason}>{r.reason}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                    {format(new Date(r.created_at), 'dd/MM/yyyy', { locale: ar })}
                  </td>
                  <td className="px-5 py-3.5">{STATUS[r.status]}</td>
                  <td className="px-5 py-3.5">
                    {r.status === 'pending' && (
                      <div className="flex gap-1.5">
                        <Button size="xs" variant="success" loading={busy === r.id} disabled={!!busy} onClick={() => approve(r.id)}>
                          <CheckCircle size={13} /> قبول
                        </Button>
                        <Button size="xs" variant="danger" loading={busy === r.id} disabled={!!busy} onClick={() => reject(r.id)}>
                          <XCircle size={13} /> رفض
                        </Button>
                      </div>
                    )}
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
