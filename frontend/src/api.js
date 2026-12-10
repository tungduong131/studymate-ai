import axios from 'axios'

const API = axios.create({ 
  // Nhớ kiểm tra kỹ đường link này đúng với link Backend Render của bạn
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
    // Đã xóa hoàn toàn lệnh window.location.href = '/login' ở đây
    // để không bị tự động load lại trang khi nhập sai mật khẩu
    return Promise.reject(err)
  }
)

export default API