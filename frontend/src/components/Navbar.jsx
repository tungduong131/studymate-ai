import { useNavigate } from 'react-router-dom'

export default function Navbar({ tab, setTab }) {
  const nav = useNavigate()
  const logout = () => { localStorage.removeItem('token'); nav('/login') }
  const tabs = [
    { k: 'chat', label: '💬 Chat AI' },
    { k: 'planner', label: '📚 Kế hoạch' },
    { k: 'reminder', label: '⏰ Nhắc học' },
    { k: 'progress', label: '🎯 Tiến độ' },
    { k: 'community', label: '🤝 Cộng đồng' },
  ]
  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-bold text-indigo-700">
          StudyMate AI <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded ml-2">11A3</span>
        </h1>
        <div className="flex gap-2 flex-wrap">
          {tabs.map(t => (
            <button key={t.k} onClick={() => setTab(t.k)}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${tab === t.k ? 'bg-indigo-600 text-white' : 'text-gray-700 hover:bg-indigo-50'}`}>
              {t.label}
            </button>
          ))}
          <button onClick={logout} className="px-3 py-2 rounded-lg text-sm bg-red-50 text-red-600 hover:bg-red-100">Đăng xuất</button>
        </div>
      </div>
    </nav>
  )
}