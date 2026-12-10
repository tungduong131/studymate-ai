import { useNavigate } from 'react-router-dom'
import { MessageSquare, Calendar, Bell, Target, Users, LogOut, BrainCircuit } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Navbar({ tab, setTab }) {
  const nav = useNavigate()
  
  const logout = () => { 
    localStorage.removeItem('token')
    nav('/login') 
  }

  const tabs = [
    { k: 'chat', label: 'Chat AI', icon: MessageSquare },
    { k: 'planner', label: 'Kế hoạch', icon: Calendar },
    { k: 'reminder', label: 'Nhắc học', icon: Bell },
    { k: 'progress', label: 'Tiến độ', icon: Target },
    { k: 'community', label: 'Cộng đồng', icon: Users },
  ]

  return (
    <nav className="sticky top-0 z-40 bg-slate-900/60 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-4">
        
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setTab('chat')}>
          <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
            <BrainCircuit className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">StudyMate AI</h1>
            <p className="text-[10px] font-semibold text-indigo-400 tracking-wider">LỚP 11A3</p>
          </div>
        </div>

        {/* Menu Tabs */}
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-2xl border border-white/5">
          {tabs.map(t => {
            const Icon = t.icon
            const isActive = tab === t.k
            return (
              <button 
                key={t.k} 
                onClick={() => setTab(t.k)}
                className={`relative px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all duration-300 ${isActive ? 'text-white' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="activeTab" 
                    className="absolute inset-0 bg-indigo-600 rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.5)]" 
                    transition={{ type: "spring", duration: 0.5 }}
                  />
                )}
                <Icon className={`w-4 h-4 relative z-10 ${isActive ? 'text-white' : ''}`} />
                <span className="relative z-10 hidden md:block">{t.label}</span>
              </button>
            )
          })}
        </div>

        {/* Nút Đăng xuất */}
        <button 
          onClick={logout} 
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:block">Đăng xuất</span>
        </button>
      </div>
    </nav>
  )
}