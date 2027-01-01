import OkLink from '@/components/OkLink'
import '@/styles/toolcard.css'

export default function ToolCard({ tool }) {
  return (
    <OkLink to={tool.href} label={tool.navLabel} className="tool-card ok-card ok-spot" data-batch="" data-tilt="" data-cursor-label="Open tool">
      <span className="tool-card__abbr ok-outline" data-depth="1" aria-hidden="true">{tool.abbr}</span>
      <span>
        <span className="tool-card__name">{tool.name}</span>
        <span className="tool-card__desc">{tool.desc}</span>
      </span>
    </OkLink>
  )
}
