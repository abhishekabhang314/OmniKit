import { lazy, Suspense, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import OkLink from '@/components/OkLink'
import ToolCard from '@/components/ToolCard'
import NotFoundPage from '@/pages/NotFoundPage'
import { usePageMotion } from '@/hooks/usePageMotion'
import { findCategory, findTool, tools, CONTRIBUTING_URL } from '@/lib/catalog'
import '@/styles/tool.css'

const TOOL_COMPONENTS = {
  'qr-code-generator': lazy(() => import('@/tools/QRCodeGenerator')),
  'unit-converter': lazy(() => import('@/tools/UnitConverter')),
  'emi-calculator': lazy(() => import('@/tools/EMICalculator')),
  'password-generator': lazy(() => import('@/tools/PasswordGenerator')),
  'uuid-generator': lazy(() => import('@/tools/UUIDGenerator')),
  'color-converter': lazy(() => import('@/tools/ColorConverter')),
  'bmi-calculator': lazy(() => import('@/tools/BMICalculator')),
  'age-calculator': lazy(() => import('@/tools/AgeCalculator')),
}

export default function ToolPage() {
  const { category, toolId } = useParams()
  const tool = findTool(toolId)
  if (!tool || tool.category !== category) return <NotFoundPage />
  return <Tool tool={tool} />
}

function Tool({ tool }) {
  const root = useRef(null)
  const cat = findCategory(tool.category)
  const ToolComponent = TOOL_COMPONENTS[tool.id]
  const related = tools.filter(t => t.category === tool.category && t.id !== tool.id)

  usePageMotion(root, { fast: true })
  useEffect(() => { document.title = `${tool.name} — OmniKit` }, [tool.name])

  return (
    <main ref={root} className="tl-page">
      <nav className="tl-crumbs ok-label" aria-label="Breadcrumb">
        <OkLink to="/" label="OmniKit">OmniKit</OkLink><span>/</span>
        <OkLink to={cat.href} label={cat.navLabel}>{cat.name}</OkLink><span>/</span>
        <span aria-current="page">{tool.name}</span>
      </nav>

      <div className="tl-head">
        <h1 data-split="intro">{tool.name}</h1>
        <div className="tl-head__side" data-intro="">
          <p>{tool.desc}</p>
          {tool.isNew && <span className="tl-new">New</span>}
        </div>
      </div>

      {ToolComponent ? (
        <Suspense fallback={<div className="tl-soon ok-label">Loading tool…</div>}>
          <ToolComponent tool={tool} />
        </Suspense>
      ) : (
        <div className="tl-soon">
          <span className="ok-label">Coming soon</span>
          <p>This tool is registered but not built yet. Want to ship it?</p>
          <OkLink to={CONTRIBUTING_URL} className="ok-btn ok-btn--accent">Contribute →</OkLink>
        </div>
      )}

      {related.length > 0 && (
        <section className="tl-related">
          <div className="tl-related__head">
            <h2 data-split="scroll">More {cat.name}</h2>
            <OkLink to={cat.href} label={cat.navLabel} className="ok-btn ok-btn--quiet" data-magnetic="">All {cat.name} →</OkLink>
          </div>
          <div className="tool-cards">
            {related.map(t => <ToolCard key={t.id} tool={t} />)}
          </div>
        </section>
      )}
    </main>
  )
}
