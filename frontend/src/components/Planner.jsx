import { useEffect, useState } from 'react'
import API from '../api'
import { Calendar, Target, Sparkles, BookOpen, Clock, Lightbulb } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Planner() {
  const [subject, setSubject] = useState('')
  const [goal, setGoal] = useState('')
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    try {
      const { data } = await API.get('/planner/')
      setPlans(data)
    } catch (e) {
      console.log(e)
    }
  }
  
  useEffect(() => { load() }, [])

  const create = async (e) => {
    e.preventDefault()
    if (!subject || !goal) return
    setLoading(true)
    try {
      await API.post('/planner/generate', { subject, goal })
      setSubject(''); setGoal(''); await load()
    } catch (e) {
      console.log(e)
    } finally { 
      setLoading(false) 
    }
  }

  return (
    <div className="space-y-6">
      {/* Form tạo kế hoạch */}
      <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full mix-blend-screen filter blur-3xl"></div>
        
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            Tạo kế hoạch học tập bằng AI
          </h2>
          
          <form onSubmit={create} className="grid md:grid-cols-3 gap-4">
            <div className="relative group">
              <BookOpen className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400 transition-colors" />
              <input 
                className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                placeholder="Môn học (VD: Toán)"
                value={subject} onChange={e => setSubject(e.target.value)} 
              />
            </div>
            
            <div className="relative group md:col-span-2 flex gap-3">
              <div className="relative flex-1">
                <Target className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400 transition-colors" />
                <input 
                  className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  placeholder="Mục tiêu (VD: Nắm chắc chương 3 để thi giữa kì)"
                  value={goal} onChange={e => setGoal(e.target.value)} 
                />
              </div>
              <button 
                type="submit"
                disabled={loading} 
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-2xl px-6 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
              >
                {loading ? 'AI đang tạo...' : '✨ Tạo'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Danh sách kế hoạch */}
      <div className="space-y-6">
        <AnimatePresence>
          {plans.map(p => {
            let data = {}
            try { data = JSON.parse(p.schedule) } catch {}
            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={p.id} 
                className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-3xl shadow-lg p-6 md:p-8"
              >
                <div className="flex items-center gap-3 mb-6 border-b border-white/[0.05] pb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{p.subject}</h3>
                    <p className="text-gray-400 text-sm flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" /> {p.goal}
                    </p>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(data.schedule || []).map((s, i) => (
                    <div key={i} className="bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06] transition-colors rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-indigo-300">{s.day}</p>
                        <p className="text-xs font-medium text-gray-400 flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg">
                          <Clock className="w-3 h-3" /> {s.time}
                        </p>
                      </div>
                      <p className="text-sm text-gray-300 leading-relaxed">{s.task}</p>
                    </div>
                  ))}
                </div>

                {data.tips && (
                  <div className="mt-6 bg-yellow-500/5 border border-yellow-500/10 rounded-2xl p-4">
                    <p className="font-semibold text-sm text-yellow-400 mb-2 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4" /> Mẹo học tập từ AI:
                    </p>
                    <ul className="list-disc list-inside text-sm text-gray-400 space-y-1 ml-1">
                      {data.tips.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  </div>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
        {plans.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Chưa có kế hoạch nào. Hãy nhập môn học và mục tiêu ở trên để AI tạo cho bạn nhé!</p>
          </div>
        )}
      </div>
    </div>
  )
}