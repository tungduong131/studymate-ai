import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../api'

export default function Register() {
  const [form, setForm] = useState({ full_name: '', email: '', password: '', grade: '11A3' })
  const [err, setErr] = useState('')
  const nav = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try {
      await API.post('/auth/register', form)
      nav('/login')
    } catch (e) {
      setErr(e.response?.data?.detail || 'Đăng ký thất bại')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-2xl w-96">
        <h1 className="text-2xl font-bold text-center text-indigo-700 mb-4">Tạo tài khoản</h1>
        {err && <p className="text-red-500 text-sm mb-3">{err}</p>}
        <input className="w-full border rounded-lg p-3 mb-3" placeholder="Họ tên"
          value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
        <input className="w-full border rounded-lg p-3 mb-3" placeholder="Email"
          value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <input type="password" className="w-full border rounded-lg p-3 mb-3" placeholder="Mật khẩu"
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        <select className="w-full border rounded-lg p-3 mb-4"
          value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}>
          <option>11A3</option><option>11A1</option><option>11A2</option>
        </select>
        <button className="w-full bg-indigo-600 text-white rounded-lg p-3 font-semibold hover:bg-indigo-700">Đăng ký</button>
        <p className="text-sm text-center mt-4">
          Đã có tài khoản? <Link to="/login" className="text-indigo-600">Đăng nhập</Link>
        </p>
      </form>
    </div>
  )
}