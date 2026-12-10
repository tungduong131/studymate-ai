import { useEffect, useState } from 'react'
import API from '../api'
import { Bell, Plus, CheckCircle2, Clock, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Reminder() {
  const [list, setList] = useState([])
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')

  const load = async () => {
    try {
      const { data } = await API.get('/reminders/')
      setList(data)
    } catch (e) {
      console.log(e)
    }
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
    <div className="space-y-6">
      {/* Form thêm nhắc nhở */}
      <form onSubmit={add} className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Bell className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            placeholder="Việc cần làm (VD: Ôn tập Lý thuyết...)"
            value={title} onChange={e => setTitle(e.target.value)} 
          />
        </div>
        <input 
          type="datetime-local" 
          className="bg-white/[0.03] border border-white/[0.08] text-white rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all [color-scheme:dark]"
          value={time} onChange={e => setTime(e.target.value)} 
        />
        <button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-2xl px-6 py-3 flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)]">
          <Plus className="w-5 h-5" /> Thêm
        </button>
      </form>

      {/* Danh sách nhắc nhở */}
      <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-400" /> Lịch trình của bạn
        </h2>
        
        {list.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Chưa có nhắc nhở nào. Hãy thêm việc cần làm nhé!</p>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence>
              {list.map(r => (
                <motion.li 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={r.id} 
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    r.is_done 
                      ? 'bg-green-500/5 border-green-500/10' 
                      : 'bg-white/[0.03] border-white/[0.05] hover:bg-white/[0.06]'
                  }`}
                >
                  <div>
                    <p className={`font-semibold transition-colors ${r.is_done ? 'line-through text-gray-500' : 'text-white'}`}>
                      {r.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(r.due_time).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  {!r.is_done ? (
                    <button 
                      onClick={() => done(r.id)} 
                      className="bg-green-500/20 text-green-400 hover:bg-green-500/30 p-2 rounded-xl transition-all flex items-center gap-2 text-sm font-medium"
                    >
                      <CheckCircle2 className="w-5 h-5" /> Xong
                    </button>
                  ) : (
                    <CheckCircle2 className="w-6 h-6 text-green-500/50" />
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  )
}