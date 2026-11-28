import { useState } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import Button from '../common/Button'
import toast from 'react-hot-toast'
import { Plus, Trash2, CheckCircle } from 'lucide-react'

const emptyQuestion = () => ({
  text: '',
  options: ['', '', '', ''],
  correct: 0,
})

export default function QuizBuilder({ roomId, onSave }) {
  const { profile } = useAuth()
  const [title, setTitle]         = useState('')
  const [questions, setQuestions] = useState([emptyQuestion()])
  const [saving, setSaving]       = useState(false)

  const addQuestion = () => setQuestions(p => [...p, emptyQuestion()])

  const removeQuestion = (i) =>
    setQuestions(p => p.filter((_, idx) => idx !== i))

  const updateQuestion = (i, field, value) =>
    setQuestions(p => p.map((q, idx) => idx === i ? { ...q, [field]: value } : q))

  const updateOption = (qi, oi, value) =>
    setQuestions(p => p.map((q, idx) =>
      idx === qi ? { ...q, options: q.options.map((o, oidx) => oidx === oi ? value : o) } : q
    ))

  const handleSave = async () => {
    if (!title.trim()) return toast.error('أدخل عنوان الاختبار')
    if (questions.some(q => !q.text.trim() || q.options.some(o => !o.trim()))) {
      return toast.error('أكمل جميع الأسئلة والخيارات')
    }
    setSaving(true)
    try {
      const { data: quiz, error: qErr } = await supabase
        .from('quizzes')
        .insert([{ title, room_id: roomId, created_by: profile.id }])
        .select()
        .single()
      if (qErr) throw qErr

      const rows = questions.map((q, i) => ({
        quiz_id:           quiz.id,
        question_text:     q.text,
        options:           q.options.map((opt, idx) => ({ id: idx.toString(), text: opt })),
        correct_option_id: q.correct.toString(),
        order_index:       i,
      }))

      const { error: rErr } = await supabase.from('quiz_questions').insert(rows)
      if (rErr) throw rErr

      toast.success('تم حفظ الاختبار بنجاح!')
      setTitle('')
      setQuestions([emptyQuestion()])
      onSave?.()
    } catch (e) {
      toast.error(e.message || 'فشل حفظ الاختبار')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card space-y-6">
      <h3 className="text-xl font-bold text-slate-900">إنشاء اختبار جديد</h3>

      {/* Title */}
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1.5">عنوان الاختبار *</label>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="عنوان الاختبار..."
          className="input-base"
        />
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, qi) => (
          <div key={qi} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="flex items-start justify-between mb-3">
              <span className="text-sm font-bold text-slate-600">السؤال {qi + 1}</span>
              {questions.length > 1 && (
                <button onClick={() => removeQuestion(qi)} className="text-red-400 hover:text-red-600 transition-colors">
                  <Trash2 size={15} />
                </button>
              )}
            </div>

            <textarea
              value={q.text}
              onChange={e => updateQuestion(qi, 'text', e.target.value)}
              placeholder="نص السؤال..."
              rows={2}
              className="input-base resize-none mb-3 text-sm"
            />

            <div className="space-y-2">
              {q.options.map((opt, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuestion(qi, 'correct', oi)}
                    className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                      q.correct === oi
                        ? 'border-emerald-500 bg-emerald-500'
                        : 'border-slate-300'
                    }`}
                  >
                    {q.correct === oi && <CheckCircle size={12} className="text-white" />}
                  </button>
                  <input
                    value={opt}
                    onChange={e => updateOption(qi, oi, e.target.value)}
                    placeholder={`الخيار ${oi + 1}`}
                    className="input-base text-sm py-2"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={addQuestion} className="flex-1">
          <Plus size={16} /> سؤال جديد
        </Button>
        <Button loading={saving} onClick={handleSave} className="flex-1">
          حفظ الاختبار
        </Button>
      </div>
    </div>
  )
}
