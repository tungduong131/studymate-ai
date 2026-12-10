import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../api'
import { User, Mail, Lock, ArrowRight, BrainCircuit, Sparkles, GraduationCap, AlertCircle } from 'lucide-react'
import ParticleBackground from '../components/ParticleBackground'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function Register() {
  const [form, setForm] = useState({ full_name: '', email: '', password: '', grade: '11A3' })
  const [err, setErr] = useState(false)
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setErr(false)
    setLoading(true)
    
    try {
      await API.post('/auth/register', form)
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.', { icon: '🎉' })
      nav('/login')
    } catch (e) {
      setErr(true)
      const msg = e.response?.data?.detail || 'Đăng ký thất bại. Email có thể đã tồn tại!'
      toast.error(msg, { icon: '⚠️' })
      setTimeout(() => setErr(false), 500)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden relative selection:bg-indigo-500 selection:text-white py-10">
      
      <ParticleBackground />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40 animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40 animate-pulse animation-delay-2000"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`relative z-10 w-full max-w-[420px] p-8 bg-white/[0.03] backdrop-blur-3xl border rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-300 ${err ? 'border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)] animate-shake' : 'border-white/[0.08]'}`}
      >
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="mx-auto w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10 rounded-2xl flex items-center justify-center mb-4 shadow-inner"
          >
            <BrainCircuit className="w-8 h-8 text-indigo-300" />
          </motion.div>
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-2 tracking-tight flex items-center justify-center gap-2">
            Tạo tài khoản <Sparkles className="w-4 h-4 text-yellow-400" />
          </h1>
          <p className="text-indigo-300/70 text-sm font-medium">Tham gia cùng lớp 11A3</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="relative group">
            <User className={`absolute left-4 top-3.5 w-5 h-5 transition-colors ${err ? 'text-red-400' : 'text-indigo-400/70 group-focus-within:text-indigo-400'}`} />
            <input 
              type="text" 
              placeholder="Họ và tên" 
              className={`w-full bg-white/[0.03] border text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all duration-300 ${err ? 'border-red-500/50 focus:ring-red-500/50' : 'border-white/[0.08] focus:ring-indigo-500/50'}`}
              value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required
            />
            {err && <AlertCircle className="absolute right-4 top-3.5 w-5 h-5 text-red-400" />}
          </div>

          <div className="relative group">
            <Mail className={`absolute left-4 top-3.5 w-5 h-5 transition-colors ${err ? 'text-red-400' : 'text-indigo-400/70 group-focus-within:text-indigo-400'}`} />
            <input 
              type="email" 
              placeholder="Email" 
              className={`w-full bg-white/[0.03] border text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all duration-300 ${err ? 'border-red-500/50 focus:ring-red-500/50' : 'border-white/[0.08] focus:ring-indigo-500/50'}`}
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required
            />
            {err && <AlertCircle className="absolute right-4 top-3.5 w-5 h-5 text-red-400" />}
          </div>

          <div className="relative group">
            <Lock className={`absolute left-4 top-3.5 w-5 h-5 transition-colors ${err ? 'text-red-400' : 'text-indigo-400/70 group-focus-within:text-indigo-400'}`} />
            <input 
              type="password" 
              placeholder="Mật khẩu" 
              className={`w-full bg-white/[0.03] border text-white placeholder-gray-500 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all duration-300 ${err ? 'border-red-500/50 focus:ring-red-500/50' : 'border-white/[0.08] focus:ring-indigo-500/50'}`}
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required
            />
            {err && <AlertCircle className="absolute right-4 top-3.5 w-5 h-5 text-red-400" />}
          </div>

          <div className="relative group">
            <GraduationCap className={`absolute left-4 top-3.5 w-5 h-5 transition-colors ${err ? 'text-red-400' : 'text-indigo-400/70 group-focus-within:text-indigo-400'}`} />
            <select 
              className={`w-full bg-white/[0.03] border text-white rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 appearance-none transition-all duration-300 cursor-pointer ${err ? 'border-red-500/50 focus:ring-red-500/50' : 'border-white/[0.08] focus:ring-indigo-500/50'}`}
              value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}
            >
              <option className="bg-slate-800 text-white" value="11A3">Lớp 11A3</option>
              <option className="bg-slate-800 text-white" value="11A1">Lớp 11A1</option>
              <option className="bg-slate-800 text-white" value="11A2">Lớp 11A2</option>
            </select>
            <div className="absolute right-4 top-4 pointer-events-none">
              <svg className={`w-4 h-4 ${err ? 'text-red-400' : 'text-indigo-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading} 
            className={`w-full text-white font-semibold rounded-2xl py-3.5 flex items-center justify-center gap-2 transition-all mt-2 disabled:opacity-70 ${err ? 'bg-red-600 hover:bg-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)]' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]'}`}
          >
            <span className="relative z-10 flex items-center gap-2">
              {loading ? 'Đang tạo...' : 'Đăng ký'}
              {!loading && <ArrowRight className="w-5 h-5" />}
            </span>
          </motion.button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Đã có tài khoản?{' '}
          <Link to="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
            Đăng nhập
          </Link>
        </p>
      </motion.div>
    </div>
  )
}