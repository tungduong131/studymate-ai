import { useState, useRef, useEffect } from 'react'
import API from '../api'
import { Send, Bot, User, Sparkles, Image as ImageIcon, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

export default function ChatBot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Xin chào! Mình là StudyMate AI. Bạn có thể nhắn tin hoặc gửi ảnh bài tập để mình giải giúp nhé! 📚' }
  ])
  const [input, setInput] = useState('')
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }
  useEffect(() => { scrollToBottom() }, [messages, loading])

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImage(reader.result)
        setImagePreview(URL.createObjectURL(file))
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setImage(null)
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const send = async () => {
    if ((!input.trim() && !image) || loading) return
    
    const userMsg = { 
      role: 'user', 
      content: input || 'Giải bài tập trong ảnh này giúp mình',
      image: imagePreview
    }
    
    const newMsgs = [...messages, userMsg]
    setMessages(newMsgs)
    
    const currentInput = input
    const currentImage = image
    setInput('')
    removeImage()
    setLoading(true)
    
    try {
      const { data } = await API.post('/chat/', {
        message: currentInput || 'Hãy giải bài tập trong ảnh này chi tiết giúp mình.',
        history: messages.slice(-4).map(m => ({ role: m.role, content: m.content })),
        image_base64: currentImage
      })
      setMessages([...newMsgs, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages([...newMsgs, { role: 'assistant', content: '⚠️ Lỗi kết nối AI, thử lại sau nhé.' }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') send()
  }

  return (
    <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] rounded-3xl shadow-2xl h-[80vh] flex flex-col overflow-hidden">
      
      {/* Header */}
      <div className="p-4 border-b border-white/[0.05] flex items-center gap-3 bg-white/[0.01]">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
          <Bot className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Trợ lý giải bài tập <Sparkles className="w-4 h-4 text-yellow-400" />
          </h2>
          <p className="text-xs text-green-400 font-medium flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Đang trực tuyến
          </p>
        </div>
      </div>

      {/* Khung chứa tin nhắn */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((m, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i} 
            className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg ${m.role === 'user' ? 'bg-indigo-600' : 'bg-slate-800 border border-white/10'}`}>
              {m.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-indigo-400" />}
            </div>
            
            <div className={`max-w-[85%] flex flex-col gap-2 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              {m.image && (
                <img src={m.image} alt="Uploaded" className="max-w-[200px] rounded-xl border border-white/20 shadow-lg" />
              )}
              
              <div className={`px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed shadow-md overflow-x-auto custom-markdown ${
                m.role === 'user' 
                  ? 'bg-gradient-to-br from-indigo-600 to-indigo-500 text-white rounded-tr-sm' 
                  : 'bg-white/[0.05] border border-white/[0.05] text-gray-200 rounded-tl-sm'
              }`}>
                <ReactMarkdown
                  remarkPlugins={[remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                  components={{
                    p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-semibold text-white" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc list-inside ml-2 space-y-1 my-2" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal list-inside ml-2 space-y-1 my-2" {...props} />,
                    span: ({node, className, ...props}) => {
                      if (className?.includes('katex')) {
                        return <span className={`${className} text-indigo-200`} {...props} />
                      }
                      return <span className={className} {...props} />
                    }
                  }}
                >
                  {m.content}
                </ReactMarkdown>
              </div>
            </div>
          </motion.div>
        ))}
        
        {loading && (
          <div className="flex gap-4">
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="bg-white/[0.05] border border-white/[0.05] px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Khung nhập tin nhắn */}
      <div className="p-4 border-t border-white/[0.05] bg-white/[0.01]">
        <AnimatePresence>
          {imagePreview && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="max-w-4xl mx-auto mb-3 relative inline-block">
              <img src={imagePreview} alt="Preview" className="h-20 rounded-lg border border-white/20" />
              <button onClick={removeImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative flex items-center max-w-4xl mx-auto gap-2">
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-indigo-400 rounded-xl transition-all"
            title="Gửi ảnh bài tập"
          >
            <ImageIcon className="w-5 h-5" />
          </button>

          <div className="relative flex-1">
            <input 
              className="w-full bg-white/[0.03] border border-white/[0.08] text-white placeholder-gray-500 rounded-2xl py-4 pl-5 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              placeholder="Nhập câu hỏi hoặc gửi ảnh..."
              value={input} 
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button 
              onClick={send} 
              disabled={loading || (!input.trim() && !image)}
              className="absolute right-2 top-2 p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all disabled:opacity-50 shadow-lg"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}