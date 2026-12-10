import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../api'
import { Mail, Lock, ArrowRight, BrainCircuit, Sparkles } from 'lucide-react'
import ParticleBackground from '../components/ParticleBackground'
import ErrorModal from '../components/ErrorModal'
import { motion } from 'framer-motion'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  // Trạng thái cho Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [errorTitle, setErrorTitle] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorTitle('Thiếu thông tin')
      setErrorMessage('Vui lòng nhập đầy đủ email và mật khẩu.')
      setModalOpen(true)
      return
    }

    setLoading(true)
    setModalOpen(false)
    
    try {
      const { data } = await API.post('/auth/login', { email, password })
      
      // BẢO VỆ: Chỉ lưu token và chuyển trang nếu API thực sự trả về access_token
      if (data && data.access_token) {
        localStorage.setItem('token', data.access_token)
        nav('/')
      } else {
        throw new Error("Không nhận được token hợp lệ")
      }
      
    } catch (e) {
      console.log("Lỗi đăng nhập chi tiết:", e)
      
      const status = e.response?.status
      const msg = e.response?.data?.detail || ''

      // Phân loại lỗi để hiển thị thông báo phù hợp
      if (status === 401 || msg.includes('Sai email') || msg.includes('mật khẩu')) {
        setErrorTitle('Đăng nhập thất bại')
        setErrorMessage('Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại!')
      } else if (!e.response) {
        setErrorTitle('Không thể kết nối')
        setErrorMessage('Không thể kết nối đến máy chủ (Backend có thể đang ngủ). Vui lòng thử lại sau 30 giây!')
      } else {
        setErrorTitle('Lỗi hệ thống')
        setErrorMessage(msg || 'Đã xảy ra lỗi không xác định. Vui lòng thử lại sau!')
      }
      
      setModalOpen(true)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleLogin()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden relative selection:bg-indigo-500 selection:text-white">
      <ParticleBackground />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-screen filter blur-[120px] opacity-50 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[120px] opacity-50 animate-pulse animation-delay-2000"></div>

      <ErrorModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={errorTitle} 
        message={errorMessage} 
      />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[420px] p-10 bg-white/[0.03] backdrop-blur-3xl border border-white/[0.08] rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
      >
        <div className="text-center mb-10">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="mx-auto w-20 h-20 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10 rounded-3xl flex items-center justify-center mb-6 shadow-inner relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <BrainCircuit className="w-10 h-10 text-indigo-300" />
          </motion.div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-2 tracking-tight flex items-center justify-center gap-2">
            StudyMate AI <Sparkles className="w-5 h-5 text-yellow-400" />
          </h1>
          <p className="text-indigo-300/70 text-sm font-medium tracking-wide">TRỢ LÝ HỌC TẬP THÔNG MINH 11A3</p>
        </div>

        <div className="space-y-5">
          <div className="relative group">
            <Mail className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400 transition-colors" />
            <input 
              type="email" 
              placeholder="Email của bạn" 
              className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all duration-300"
              value={email} onChange={e => setEmail(e.target.value)} 
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-3.5 w-5 h-5 text-indigo-400/70 group-focus-within:text-indigo-400 transition-colors" />
            <input 
              type="password" 
              placeholder="Mật khẩu" 
              className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all duration-300"
              value={password} onChange={e => setPassword(e.target.value)} 
              onKeyDown={handleKeyDown}
            />
          </div>

          {/* Sử dụng thẻ div thay vì button để chặn 100% hành vi mặc định */}
          <div 
            onClick={handleLogin}
            className={`w-full relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-2xl py-3.5 flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] mt-2 cursor-pointer select-none ${loading ? 'opacity-70 pointer-events-none' : ''}`}
          >
            <span className="relative z-10 flex items-center gap-2">
              {loading ? 'Đang xử lý...' : 'Đăng nhập'}
              {!loading && <ArrowRight className="w-5 h-5" />}
            </span>
          </div>
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
            Đăng ký ngay
          </Link>
        </p>
      </motion.div>
    </div>
  )
}