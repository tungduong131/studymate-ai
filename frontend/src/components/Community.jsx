import { useEffect, useState } from 'react'
import API from '../api'

export default function Community() {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')

  const load = async () => {
    const { data } = await API.get('/community/')
    setPosts(data)
  }
  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    await API.post('/community/', { content })
    setContent(''); load()
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="font-bold text-indigo-700 mb-3">💬 Cộng đồng 11A3</h2>
        <textarea className="w-full border rounded-lg p-3 mb-3" rows="3"
          placeholder="Chia sẻ tài liệu, đặt câu hỏi..."
          value={content} onChange={e => setContent(e.target.value)} />
        <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700">Đăng</button>
      </form>

      {posts.map(p => (
        <div key={p.id} className="bg-white rounded-2xl shadow p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700">
              {p.author?.full_name?.[0] || '?'}
            </div>
            <div>
              <p className="font-semibold">{p.author?.full_name}</p>
              <p className="text-xs text-gray-500">{p.author?.grade} · {new Date(p.created_at).toLocaleString('vi-VN')}</p>
            </div>
          </div>
          <p className="text-gray-800 whitespace-pre-wrap">{p.content}</p>
        </div>
      ))}
    </div>
  )
}