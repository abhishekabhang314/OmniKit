import { useSyncExternalStore } from 'react'
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
})

// The API runs on a free host that sleeps after about 15 idle minutes and then
// takes up to a minute to wake. serverReady() resolves once /health answers, and
// useServer() lets the UI show what is going on meanwhile.
const SLOW_MS = 1500
const GIVE_UP_MS = 90_000
const RETRY_MS = 3000
const IDLE_MS = 10 * 60_000

// status: 'checking' | 'waking' (slow to answer) | 'up' | 'down' (gave up)
let server = { status: 'checking', since: 0, attempt: 0 }
let ready = null
let lastOk = 0
const listeners = new Set()

const setServer = patch => {
  server = { ...server, ...patch }
  listeners.forEach(f => f())
}
const subscribe = f => { listeners.add(f); return () => listeners.delete(f) }
export const useServer = () => useSyncExternalStore(subscribe, () => server)

// Dev only: open a tool with ?wake to hold the waking panel, or ?wake=down for the failed one.
const preview = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('wake') : null

async function wake() {
  const since = Date.now()
  setServer({ status: 'checking', since })
  if (preview === 'down') {
    setServer({ status: 'down' })
    throw new Error('Preview of the failed state')
  }
  const slow = setTimeout(() => setServer({ status: 'waking' }), SLOW_MS)
  if (preview != null) return new Promise(() => {})
  try {
    for (;;) {
      try {
        await api.get('/health', { timeout: Math.max(1, since + GIVE_UP_MS - Date.now()) })
        lastOk = Date.now()
        setServer({ status: 'up' })
        return
      } catch (err) {
        if (Date.now() + RETRY_MS > since + GIVE_UP_MS) {
          ready = null // the next request tries again
          setServer({ status: 'down' })
          throw err
        }
        await new Promise(r => setTimeout(r, RETRY_MS))
      }
    }
  } finally {
    clearTimeout(slow)
  }
}

export function serverReady() {
  if (server.status === 'up' && Date.now() - lastOk > IDLE_MS) ready = null
  return (ready ??= wake())
}

// Retry button: bumping `attempt` makes every live tool send its request again.
export function retryServer() {
  ready = null
  serverReady().catch(() => {})
  setServer({ attempt: server.attempt + 1 })
}

// No response at all, or the host's own "still asleep" answers.
const isAsleep = err => err.code === 'ERR_NETWORK' || [429, 502, 503, 504].includes(err.response?.status)

export async function postWhenReady(path, body, signal) {
  const send = async () => {
    await serverReady()
    signal.throwIfAborted()
    const res = await api.post(path, body, { signal })
    lastOk = Date.now()
    return res
  }
  try {
    return await send()
  } catch (err) {
    if (signal.aborted || server.status !== 'up' || !isAsleep(err)) throw err
    ready = null
    try {
      return await send()
    } catch (again) {
      // /health just answered, so the connection is fine: this request crashed the server.
      if (again.code === 'ERR_NETWORK' && server.status === 'up') again.code = 'SERVER_ERROR'
      throw again
    }
  }
}
