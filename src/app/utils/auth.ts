import Cookies from 'js-cookie'

export type AuthUser = {
  id: number
  name: string
  email: string
  role: string
}

const TOKEN_KEY = 'authToken'
const USER_KEY = 'authUser'

// Where each role lands after login — add new roles here as they're introduced
const ROLE_REDIRECTS: Record<string, string> = {
  admin: '/dashboard',
  user: '/dashboard'
}

export const saveAuthSession = (token: string, user: AuthUser) => {
  // Safari drops `secure` cookies on http://localhost, so only set the flag on https
  const secure = window.location.protocol === 'https:'

  Cookies.set(TOKEN_KEY, token, { secure, sameSite: 'strict' })
  Cookies.set(USER_KEY, JSON.stringify(user), { secure, sameSite: 'strict' })
}

export const clearAuthSession = () => {
  Cookies.remove(TOKEN_KEY)
  Cookies.remove(USER_KEY)
}

export const getAuthToken = (): string | undefined => Cookies.get(TOKEN_KEY)

export const getCurrentUser = (): AuthUser | null => {
  const raw = Cookies.get(USER_KEY)
  return raw ? JSON.parse(raw) : null
}

export const getRedirectPathForRole = (role: string): string => ROLE_REDIRECTS[role] ?? '/dashboard'