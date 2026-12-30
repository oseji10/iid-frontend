// This is your existing api.ts, included here only so the import path in
// finalBriefs.ts resolves. Delete this file and point the import at your
// real api.ts if it lives elsewhere (e.g. '@/lib/api').
import axios from 'axios'
import { getAuthToken, clearAuthSession } from './auth'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL
})

api.interceptors.request.use(config => {
  const token = getAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    // A wrong password on the login form is also a 401: let the form show its message
    if (error.response?.status === 401 && !error.config?.url?.endsWith('/login')) {
      clearAuthSession()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api