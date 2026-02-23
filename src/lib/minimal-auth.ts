// Simple session management with Cookies for middleware support
export interface User {
  id: string
  email: string
  name: string
  role: string
}

const SESSION_COOKIE_NAME = 'gym-session'

export const getSession = (): User | null => {
  if (typeof window !== 'undefined') {
    const cookies = document.cookie.split('; ')
    const sessionCookie = cookies.find(row => row.startsWith(`${SESSION_COOKIE_NAME}=`))
    if (sessionCookie) {
      try {
        const value = decodeURIComponent(sessionCookie.split('=')[1])
        return JSON.parse(value)
      } catch (e) {
        return null
      }
    }
  }
  return null
}

export const setSession = (user: User) => {
  if (typeof window !== 'undefined') {
    const value = encodeURIComponent(JSON.stringify(user))
    // Set cookie that expires in 1 day
    const expires = new Date()
    expires.setDate(expires.getDate() + 1)
    document.cookie = `${SESSION_COOKIE_NAME}=${value}; expires=${expires.toUTCString()}; path=/`
  }
}

export const clearSession = () => {
  if (typeof window !== 'undefined') {
    document.cookie = `${SESSION_COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
  }
}


// Mock user removed - using real Firebase Auth
