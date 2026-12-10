import { useState } from 'react'
import API from '../api'
import { Layers, Sparkles, RotateCw } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Flashcard() {
  const [text, setText] = useState('')
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(false)
  const [flipped, setFlipped] = useState({})

  const generate = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const { data } = await API.post('/flashcard/generate', { text })
      setCards(data.flashcards)
      setFlipped({})
    } catch (e) {
      alert('Lỗi khi tạo Flashcard!')
    } finally {
      setLoading(false)
    }
  }

  const toggleFlip = (index) => {
    setFlipped(prev => ({ ...prev, [index]: !prev[index] }))
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-400" /> Tạo Flashcard bằng AI
        </h2>
        <textarea 
          className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none mb-4"
          rows="4" placeholder="Dán một đoạn văn, bài học vào đây để AI tạo thẻ ghi nhớ..."
          value={text} onChange={e => setText(e.target.value)} 
        />
        <button onClick={generate} disabled={loading || !text.trim()} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-2xl px-6 py-3 flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] disabled:opacity-50 w-full md:w-auto">
          {loading ? 'AI đang tạo...' : <><Sparkles className="w-5 h-5" /> Tạo Flashcard</>}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} key={i} onClick={() => toggleFlip(i)} className="relative h-48 cursor-pointer perspective-1000">
            <div className={`w-full h-full transition-transform duration-500 transform-style-3d ${flipped[i] ? 'rotate-y-180' : ''}`}>
              <div className="absolute inset-0 backface-hidden bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-lg">
                <p className="text-xs font-semibold text-indigo-400 mb-2 uppercase tracking-wider">Câu hỏi</p>
                <p className="text-white font-medium">{card.front}</p>
                <RotateCw className="w-4 h-4 text-gray-500 absolute bottom-3 right-3" />
              </div>
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-indigo-600/20 border border-indigo-500/30 rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                <p className="text-xs font-semibold text-green-400 mb-2 uppercase tracking-wider">Trả lời</p>
                <p className="text-white font-medium">{card.back}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}