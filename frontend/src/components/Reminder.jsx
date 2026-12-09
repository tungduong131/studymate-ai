import { useEffect, useState } from 'react'
import API from '../api'

export default function Reminder() {
  const [list, setList] = useState([])
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')

  const load = async () => {
    const { data } = await API.get('/reminders/')
    setList(data)
  }
  useEffect(() => { load() }, [])

  const add = async (e) => {
    e.preventDefault()
    if (!title || !time) return
    await API.post('/reminders/', { title, due_time: new Date(time).toISOString() })
    setTitle(''); setTime(''); load()
  }

  const done = async (id) => {
    await API.patch(`/reminders/${id}/done`)
    load()
  }

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="bg-white rounded-2xl shadow-lg p-6 grid md:grid-cols-4 gap-3">
        <input className="border rounded-lg p-3 md:col-span-2" placeholder="Việc cần làm..."
          value={title} onChange={e => setTitle(e.target.value)} />
        <input type="datetime-local" className="border rounded-lg p-3"
          value={time} onChange={e => setTime(e.target.value)} />
        <button className="bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">Thêm</button>
      </form>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="font-bold text-indigo-700 mb-3">⏰ Nhắc học</h2>
        {list.length === 0 && <p className="text-gray-500">Chưa có nhắc nhở.</p>}
        <ul className="space-y-2">
          {list.map(r => (
            <li key={r.id} className={`flex items-center justify-between p-3 rounded-lg ${r.is_done ? 'bg-green-50' : 'bg-yellow-50'}`}>
              <div>
                <p className={`font-semibold ${r.is_done ? 'line-through text-gray-400' : ''}`}>{r.title}</p>
                <p className="text-xs text-gray-500">⏱ {new Date(r.due_time).toLocaleString('vi-VN')}</p>
              </div>
              {!r.is_done && (
                <button onClick={() => done(r.id)} className="text-sm bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600">Xong</button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}