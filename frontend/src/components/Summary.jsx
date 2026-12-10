import { useState } from 'react'
import API from '../api'
import { FileText, Sparkles, Copy } from 'lucide-react'

export default function Summary() {
  const [text, setText] = useState('')
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)

  const summarize = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const { data } = await API.post('/summary/', { text })
      setSummary(data.summary)
    } catch (e) {
      alert('Lỗi khi tóm tắt!')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary)
    alert('Đã copy vào bộ nhớ tạm!')
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" /> Tóm tắt tài liệu bằng AI
        </h2>
        <textarea 
          className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none mb-4"
          rows="6" placeholder="Dán đoạn văn bản dài hoặc tài liệu của bạn vào đây..."
          value={text} onChange={e => setText(e.target.value)} 
        />
        <button onClick={summarize} disabled={loading || !text.trim()} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-2xl px-6 py-3 flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] disabled:opacity-50 w-full md:w-auto">
          {loading ? 'AI đang tóm tắt...' : <><Sparkles className="w-5 h-5" /> Tóm tắt ngay</>}
        </button>
      </div>

      {summary && (
        <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-xl p-6 md:p-8 relative">
          <button onClick={copyToClipboard} className="absolute top-6 right-6 p-2 bg-white/[0.05] hover:bg-white/[0.1] rounded-lg transition-all" title="Copy">
            <Copy className="w-4 h-4 text-gray-400" />
          </button>
          <h3 className="text-lg font-bold text-green-400 mb-4">Kết quả tóm tắt</h3>
          <div className="text-gray-200 whitespace-pre-wrap leading-relaxed">{summary}</div>
        </div>
      )}
    </div>
  )
}