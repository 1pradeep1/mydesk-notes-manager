const KEY = 'mydesk_token'
const BASE = (import.meta.env.VITE_API_URL || '') + '/api'

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY)
export const clearToken = () => {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}
export const setToken = (token, remember) => {
  clearToken()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, token)
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  let data = {}
  try {
    data = await res.json()
  } catch {
    // empty or non-JSON response
  }
  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong')
    err.status = res.status
    throw err
  }
  return data
}