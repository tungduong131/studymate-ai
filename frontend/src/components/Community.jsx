import { useEffect, useState } from 'react'
import API from '../api'
import { Users, Send, MessageSquare, Heart } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Community() {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const load = async () => {
    try {
      const { data } = await API.get('/community/')
      setPosts(data)
    } catch (e) {
      console.log(e)
    }
  }
  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)
    try {
      await API.post('/community/', { content })
      setContent('')
      load()
    } catch (e) {
      console.log(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Khung đăng bài */}
      <form onSubmit={submit} className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-400" /> Cộng đồng 11A3
        </h2>
        <div className="relative">
          <textarea 
            className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
            rows="3"
            placeholder="Chia sẻ tài liệu, đặt câu hỏi cho cả lớp..."
            value={content} 
            onChange={e => setContent(e.target.value)} 
          />
          <button 
            type="submit"
            disabled={loading || !content.trim()}
            className="absolute bottom-3 right-3 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg disabled:opacity-50"
          >
            {loading ? 'Đang đăng...' : <><Send className="w-4 h-4" /> Đăng</>}
          </button>
        </div>
      </form>

      {/* Bảng tin */}
      <div className="space-y-4">
        <AnimatePresence>
          {posts.map(p => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={p.id} 
              className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-3xl shadow-lg p-6 hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white text-lg shadow-lg">
                  {p.author?.full_name?.[0] || '?'}
                </div>
                <div>
                  <p className="font-semibold text-white">{p.author?.full_name}</p>
                  <p className="text-xs text-gray-400">
                    Lớp {p.author?.grade} · {new Date(p.created_at).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
              
              <p className="text-gray-200 whitespace-pre-wrap leading-relaxed text-[15px] mb-4">
                {p.content}
              </p>
              
              {/* Nút tương tác (Giao diện) */}
              <div className="flex items-center gap-4 pt-3 border-t border-white/[0.05]">
                <button className="flex items-center gap-1.5 text-gray-400 hover:text-pink-500 transition-colors text-sm font-medium">
                  <Heart className="w-4 h-4" /> Thích
                </button>
                <button className="flex items-center gap-1.5 text-gray-400 hover:text-indigo-400 transition-colors text-sm font-medium">
                  <MessageSquare className="w-4 h-4" /> Bình luận
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {posts.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Chưa có bài đăng nào. Hãy là người đầu tiên chia sẻ nhé!</p>
          </div>
        )}
      </div>
    </div>
  )
}