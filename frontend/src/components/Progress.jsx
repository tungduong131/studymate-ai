import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import API from '../api'

export default function Progress() {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ subject: '', score: 0, hours_studied: 0, week: '' })

  const load = async () => {
    const { data } = await API.get('/progress/')
    setList(data)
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

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="bg-white rounded-2xl shadow-lg p-6 grid md:grid-cols-5 gap-3">
        <input className="border rounded-lg p-3" placeholder="Môn"
          value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
        <input className="border rounded-lg p-3" placeholder="Điểm" type="number" step="0.1"
          value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} />
        <input className="border rounded-lg p-3" placeholder="Giờ học" type="number" step="0.5"
          value={form.hours_studied} onChange={e => setForm({ ...form, hours_studied: e.target.value })} />
        <input className="border rounded-lg p-3" placeholder="Tuần (VD: Tuần 1)"
          value={form.week} onChange={e => setForm({ ...form, week: e.target.value })} />
        <button className="bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">+ Thêm</button>
      </form>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="font-bold text-indigo-700 mb-4">🎯 Biểu đồ tiến độ</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={list}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="subject" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#6366f1" name="Điểm" />
            <Bar dataKey="hours_studied" fill="#a855f7" name="Giờ học" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}