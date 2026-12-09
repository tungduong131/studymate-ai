import { useEffect, useState } from 'react'
import API from '../api'

export default function Planner() {
  const [subject, setSubject] = useState('')
  const [goal, setGoal] = useState('')
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    const { data } = await API.get('/planner/')
    setPlans(data)
  }
  useEffect(() => { load() }, [])

  const create = async (e) => {
    e.preventDefault()
    if (!subject || !goal) return
    setLoading(true)
    try {
      await API.post('/planner/generate', { subject, goal })
      setSubject(''); setGoal(''); await load()
    } finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-lg font-bold text-indigo-700 mb-4">📚 Tạo kế hoạch bằng AI</h2>
        <form onSubmit={create} className="grid md:grid-cols-3 gap-3">
          <input className="border rounded-lg p-3" placeholder="Môn (VD: Toán)"
            value={subject} onChange={e => setSubject(e.target.value)} />
          <input className="border rounded-lg p-3 md:col-span-2" placeholder="Mục tiêu (VD: Nắm chắc chương 3)"
            value={goal} onChange={e => setGoal(e.target.value)} />
          <button disabled={loading} className="md:col-span-3 bg-indigo-600 text-white rounded-lg p-3 font-semibold hover:bg-indigo-700 disabled:opacity-50">
            {loading ? 'AI đang tạo...' : '✨ Tạo kế hoạch'}
          </button>
        </form>
      </div>

      {plans.map(p => {
        let data = {}
        try { data = JSON.parse(p.schedule) } catch {}
        return (
          <div key={p.id} className="bg-white rounded-2xl shadow p-6">
            <h3 className="font-bold text-indigo-700 text-lg">{p.subject}</h3>
            <p className="text-gray-600 text-sm mb-3">🎯 {p.goal}</p>
            <div className="grid md:grid-cols-2 gap-2">
              {(data.schedule || []).map((s, i) => (
                <div key={i} className="bg-indigo-50 rounded-lg p-3">
                  <p className="font-semibold text-indigo-700">{s.day} · {s.time}</p>
                  <p className="text-sm text-gray-700">{s.task}</p>
                </div>
              ))}
            </div>
            {data.tips && (
              <div className="mt-3">
                <p className="font-semibold text-sm">💡 Mẹo:</p>
                <ul className="list-disc list-inside text-sm text-gray-600">
                  {data.tips.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}