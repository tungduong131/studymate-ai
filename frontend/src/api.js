import axios from 'axios'

// Đã cập nhật link Backend chạy trên Render
const API = axios.create({ 
  baseURL: 'https://studymate-ai-i9p9.onrender.com/api' 
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default API