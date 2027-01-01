import { useEffect, useRef, useState } from 'react'
import { postWhenReady, useServer } from '@/lib/api'

// FastAPI returns `detail` as a string, or as a list of validation errors.
export function apiError(err, fallback = 'Something went wrong. Please try again.') {
  const d = err?.response?.data?.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d) && d[0]?.msg) return d[0].msg.replace(/^Value error, /, '')
  if (err?.code === 'ERR_NETWORK') return 'Could not connect. Check your connection and try again.'
  return fallback
}

// POSTs `body` to `path` shortly after it stops changing, so outputs update
// live as you type. Stale responses are dropped.
//   data      last good result; kept while a newer request runs, null after an error
//   lastData  the same, but kept after an error too
//   loading   the result on screen does not belong to the current input yet
//   rejected  the API understood the request and refused the input
//   retry     sends the request again; null unless it failed through no fault of the input
export function useLiveApi(path, body, { enabled = true, delay = 250 } = {}) {
  const [state, setState] = useState({ key: null, data: null, error: null, rejected: false, loading: false })
  const [nonce, setNonce] = useState(0)
  const key = JSON.stringify(body)
  const { attempt } = useServer() // changes when the user retries a sleeping server
  const seq = useRef(0)
  const immediate = useRef(false)

  useEffect(() => {
    if (!enabled) return
    const id = ++seq.current
    const ctrl = new AbortController()
    const wait = immediate.current ? 0 : delay
    immediate.current = false
    const t = setTimeout(() => {
      setState(s => ({ ...s, loading: true }))
      postWhenReady(path, JSON.parse(key), ctrl.signal)
        .then(res => { if (id === seq.current) setState({ key, data: res.data, error: null, rejected: false, loading: false }) })
        .catch(err => {
          if (ctrl.signal.aborted || id !== seq.current) return
          setState(s => ({ key, data: s.data, error: apiError(err), rejected: [400, 422].includes(err.response?.status), loading: false }))
        })
    }, wait)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [path, key, enabled, delay, nonce, attempt])

  // Re-run the same request immediately (e.g. "Regenerate").
  const refresh = () => { immediate.current = true; setNonce(n => n + 1) }

  const { data, error, rejected } = state
  const loading = enabled && (state.loading || state.key !== key)
  const retry = enabled && error && !rejected ? refresh : null
  return { data: error ? null : data, lastData: data, error, rejected, loading, refresh, retry }
}
