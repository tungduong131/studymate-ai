import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../api'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const nav = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try {
      const { data } = await API.post('/auth/login', { email, password })
      localStorage.setItem('token', data.access_token)
      nav('/')
    } catch (e) {
      setErr(e.response?.data?.detail || 'Đăng nhập thất bại')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-2xl w-96">
        <h1 className="text-2xl font-bold text-center text-indigo-700 mb-2">StudyMate AI</h1>
        <p className="text-center text-gray-500 mb-6">Trợ lý học tập lớp 11A3</p>
        {err && <p className="text-red-500 text-sm mb-3">{err}</p>}
        <input className="w-full border rounded-lg p-3 mb-3" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" className="w-full border rounded-lg p-3 mb-4" placeholder="Mật khẩu"
          value={password} onChange={e => setPassword(e.target.value)} />
        <button className="w-full bg-indigo-600 text-white rounded-lg p-3 font-semibold hover:bg-indigo-700">Đăng nhập</button>
        <p className="text-sm text-center mt-4">
          Chưa có tài khoản? <Link to="/register" className="text-indigo-600">Đăng ký</Link>
        </p>
      </form>
    </div>
  )
}