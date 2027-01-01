import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { retryServer, useServer } from '@/lib/api'
import { parseNumber } from '@/lib/number'
import { countTo, scramble, ScrollTrigger } from '@/lib/motion'

/* Form controls for the input panel ─────────────────────────── */

export function Field({ label, aside, htmlFor, children }) {
  const Tag = htmlFor ? 'label' : 'div'
  return (
    <div className="tl-field">
      <div className="tl-field__head">
        <Tag className="ok-label" htmlFor={htmlFor}>{label}</Tag>
        {aside != null && <span className="ok-meta tl-field__aside">{aside}</span>}
      </div>
      {children}
    </div>
  )
}

// Joined button group with one active option.
export function Segmented({ label, options, value, onChange, wrap }) {
  return (
    <div role="group" aria-label={label} className={`tl-seg${wrap ? ' tl-seg--wrap' : ''}`}>
      {options.map(o => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          <span>{o.label}</span>
          {o.sub && <small>{o.sub}</small>}
        </button>
      ))}
    </div>
  )
}

// Separate chips (unit pickers).
export function Chips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="tl-chips">
      {options.map(o => (
        <button key={o.value} type="button" title={o.title} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ label, sample, on, onChange }) {
  return (
    <button type="button" className="tl-toggle" aria-pressed={on} onClick={() => onChange(!on)}>
      <span className="tl-toggle__box" />
      <span className="tl-toggle__label">{label}</span>
      <span className="ok-meta">{sample}</span>
    </button>
  )
}

// Text input with prefix/suffix plus a range slider bound to the same value.
export function NumberField({ id, label, hint, value, onChange, min, max, step, prefix, suffix }) {
  const n = parseNumber(value)
  return (
    <Field label={label} aside={hint} htmlFor={id}>
      <div className="tl-num">
        {prefix && <span className="tl-num__pre">{prefix}</span>}
        <input id={id} type="text" inputMode="decimal" value={value} onChange={e => onChange(e.target.value)} />
        {suffix && <span className="tl-num__suf">{suffix}</span>}
      </div>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={isFinite(n) ? n : min} onChange={e => onChange(e.target.value)} />
    </Field>
  )
}

/* Output readouts ────────────────────────────────────────────── */

// The output is a live region, so screen readers get the final text only, not
// every frame of the animation.
function Readout({ animated, text, className, style }) {
  return (
    <span className={className} style={style}>
      <span ref={animated} aria-hidden="true" />
      <span className="ok-sr-only">{text}</span>
    </span>
  )
}

// Number that counts from its previous value to the new one.
export function CountUp({ value, format, className, style }) {
  const el = useRef(null)
  useEffect(() => { countTo(el.current, value, format) }, [value, format])
  return <Readout animated={el} text={isFinite(value) ? format(value) : '—'} className={className} style={style} />
}

// Text that decodes through random glyphs whenever it changes.
export function Scramble({ text, dur = 700, className, style }) {
  const el = useRef(null)
  useEffect(() => { scramble(el.current, text, dur) }, [text, dur])
  return <Readout animated={el} text={text} className={className} style={style} />
}

/* Actions ────────────────────────────────────────────────────── */

// True while the output is hidden or belongs to an older input.
const OutdatedContext = createContext(false)

// Output-panel button that briefly confirms ("Copied ✓") after running, or says
// that it failed when onClick returns false. It is
// disabled while the result is outdated; pass `always` if it does not use the result.
export function ActionButton({ label, done, onClick, primary, disabled, small, always }) {
  const outdated = useContext(OutdatedContext)
  const copies = label.startsWith('Copy')
  const doneLabel = done || (copies ? 'Copied ✓' : 'Done ✓')
  const [flash, setFlash] = useState(null) // 'done' | 'failed'
  const t = useRef(null)
  useEffect(() => () => clearTimeout(t.current), [])
  const run = async () => {
    const ok = await onClick()
    setFlash(ok === false ? 'failed' : 'done')
    clearTimeout(t.current)
    t.current = setTimeout(() => setFlash(null), 1500)
  }
  const cls = ['tl-act', primary && 'tl-act--primary', flash === 'done' && 'tl-act--done', small && 'tl-act--small'].filter(Boolean).join(' ')
  return (
    <button type="button" className={cls} onClick={run} disabled={disabled || (outdated && !always)} data-magnetic={small ? undefined : ''}>
      {flash === 'done' ? doneLabel : flash ? (copies ? 'Copy failed' : 'Failed') : label}
    </button>
  )
}

/* Layout ─────────────────────────────────────────────────────── */

const WAKE_BLOCKS = 60

// Covers the output while the sleeping API host starts: one block per second,
// with a sweep running over the blocks still to come. The copy stays neutral on
// purpose: visitors should not have to know about the host.
function WakePanel({ since }) {
  const [secs, setSecs] = useState(() => Math.floor((Date.now() - since) / 1000))
  useEffect(() => {
    const id = setInterval(() => setSecs(Math.floor((Date.now() - since) / 1000)), 1000)
    return () => clearInterval(id)
  }, [since])

  return (
    <div className="tl-wake">
      <div className="tl-wake__grid" aria-hidden="true">
        {Array.from({ length: WAKE_BLOCKS }, (_, i) => (
          <i key={i} className={i < Math.min(secs, WAKE_BLOCKS - 1) ? 'on' : ''} style={{ animationDelay: `${(i % 15 + Math.floor(i / 15)) * 80}ms` }} />
        ))}
      </div>
      <strong>Hold tight</strong>
      <p>{secs < WAKE_BLOCKS ? 'Getting things ready for you. This can take up to a minute.' : 'Still working on it. Thanks for waiting.'}</p>
    </div>
  )
}

function DownPanel() {
  return (
    <div className="tl-wake">
      <strong>That took too long</strong>
      <p>We couldn’t get your result. Check your connection, then try again.</p>
      <button type="button" className="tl-act tl-act--primary" onClick={retryServer}>Try again</button>
    </div>
  )
}

// Input column + sticky live output panel, with actions under the output.
// `retry` (from useLiveApi) adds a "Try again" button under the error.
export function ToolFrame({ inputs, output, actions, error, retry, busy, after }) {
  // Tools load lazily, after the page measured its scroll triggers.
  useLayoutEffect(() => { ScrollTrigger.refresh() }, [])
  const { status, since } = useServer()
  const waiting = status === 'waking' || status === 'down'

  return (
    <OutdatedContext.Provider value={waiting || !!busy}>
      <section className="tl-frame">
        <div className="tl-in">
          {inputs}
        </div>
        <div className="tl-out">
          <div className="tl-out__head">
            <span>Result</span>
            {busy && !waiting && <span className="tl-out__dot" />}
          </div>
          <div className={`tl-out__body${waiting ? ' is-waiting' : ''}`} aria-live="polite">
            {status === 'waking' && <WakePanel since={since} />}
            {status === 'down' && <DownPanel />}
            {output}
            {error && !waiting && (
              <div className="tl-err" role="alert">
                {error}
                {retry && <button type="button" className="tl-act tl-act--small" onClick={retry}>Try again</button>}
              </div>
            )}
          </div>
          <div className="tl-out__actions">
            {actions}
          </div>
        </div>
      </section>
      {after}
    </OutdatedContext.Provider>
  )
}
