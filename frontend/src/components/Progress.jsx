import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import API from '../api'
import { Target, TrendingUp, BookOpen, Clock } from 'lucide-react'

export default function Progress() {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ subject: '', score: 0, hours_studied: 0, week: '' })

  const load = async () => {
    try {
      const { data } = await API.get('/progress/')
      setList(data)
    } catch (e) {
      console.log(e)
    }
  }
  useEffect(() => { load() }, [])

  const add = async (e) => {
    e.preventDefault()
    if (!form.subject || !form.week) return
    await API.post('/progress/', {
      ...form, score: Number(form.score), hours_studied: Number(form.hours_studied)
    })
    setForm({ subject: '', score: 0, hours_studied: 0, week: '' })
    load()
  }

  // Custom Tooltip cho biểu đồ
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-white/10 p-3 rounded-xl shadow-xl">
          <p className="text-white font-semibold mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: <span className="font-bold">{entry.value}</span>
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Form nhập liệu */}
      <form onSubmit={add} className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8 grid md:grid-cols-5 gap-4">
        <div className="relative group">
          <BookOpen className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400" />
          <input className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Môn" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div className="relative group">
          <Target className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400" />
          <input className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Điểm" type="number" step="0.1" value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} />
        </div>
        <div className="relative group">
          <Clock className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400" />
          <input className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Giờ học" type="number" step="0.5" value={form.hours_studied} onChange={e => setForm({ ...form, hours_studied: e.target.value })} />
        </div>
        <div className="relative group">
          <TrendingUp className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400" />
          <input className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Tuần (VD: Tuần 1)" value={form.week} onChange={e => setForm({ ...form, week: e.target.value })} />
        </div>
        <button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-2xl py-3 px-6 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)]">
          + Thêm
        </button>
      </form>

      {/* Biểu đồ */}
      <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Target className="w-5 h-5 text-indigo-400" /> Biểu đồ tiến độ học tập
        </h2>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={list} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="subject" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="score" fill="#6366f1" name="Điểm" radius={[6, 6, 0, 0]} />
              <Bar dataKey="hours_studied" fill="#a855f7" name="Giờ học" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}