import { useState } from 'react'
import API from '../api'

export default function ChatBot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Xin chào! Mình là StudyMate AI. Bạn cần hỏi gì? 📚' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const send = async () => {
    if (!input.trim()) return
    const userMsg = { role: 'user', content: input }
    const newMsgs = [...messages, userMsg]
    setMessages(newMsgs); setInput(''); setLoading(true)
    try {
      const { data } = await API.post('/chat/', {
        message: input,
        history: messages.slice(-6).map(m => ({ role: m.role, content: m.content }))
      })
      setMessages([...newMsgs, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages([...newMsgs, { role: 'assistant', content: '⚠️ Lỗi kết nối AI.' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 h-[75vh] flex flex-col">
      <h2 className="text-lg font-bold text-indigo-700 mb-3">🤖 Trợ lý học tập thông minh</h2>
      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-4 py-2 rounded-2xl whitespace-pre-wrap ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && <p className="text-gray-400 text-sm">AI đang trả lời...</p>}
      </div>
      <div className="flex gap-2 mt-3">
        <input className="flex-1 border rounded-lg p-3" placeholder="Hỏi AI..."
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()} />
        <button onClick={send} className="bg-indigo-600 text-white px-6 rounded-lg font-semibold hover:bg-indigo-700">Gửi</button>
      </div>
    </div>
  )
}