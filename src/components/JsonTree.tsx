import { useMemo, useState } from 'react'
import { ChevronRight, Copy, Link2 } from 'lucide-react'
import { childPath, display, entries, literal, titleFor, type JsonNode } from '../lib/json'
import type { JsonLabels } from '../lib/jsonLabels'

export type JsonContext = { source: string; t: JsonLabels; copy: (text: string) => void }
type BranchProps = JsonContext & {
  node: JsonNode; path: string; name: string | number; expanded: boolean
}

function Branch({ node, path, name, expanded, ...context }: BranchProps) {
  const { source, t, copy } = context
  const [open, setOpen] = useState(expanded || path === '$')
  const [limit, setLimit] = useState(200)
  const branch = !!node.children?.length
  const kids = useMemo(() => open && branch ? entries(node) : [], [node, open, branch])
  const label = typeof name === 'number' ? `[${name}]` : name || '""'
  const title = typeof name === 'number' && titleFor(node)
  return <div className="json-branch">
    <div className="json-line">
      {branch ? <button className="json-trigger" aria-expanded={open} onClick={() => setOpen(!open)}>
        <ChevronRight size={15} /><span className="json-key">{label}</span>
        {title && <strong>{title}</strong>}<small>{display(source, node)}</small>
      </button> : <span className="json-leaf"><span className="json-key">{label}</span> <span className="json-colon">:</span> <span className={`json-${node.type}`}>{literal(source, node)}</span></span>}
      <div className="json-tools">
        <button title={`${t.path} · ${path}`} aria-label={`${t.path} ${path}`} onClick={() => copy(path)}><Link2 size={14} /></button>
        <button title={t.value} aria-label={`${t.value} ${path}`} onClick={() => copy(literal(source, node))}><Copy size={14} /></button>
      </div>
    </div>
    {open && branch && <div className="json-children">
      {kids.slice(0, limit).map(([key, child]) => <Branch key={child.offset} {...context} node={child} path={childPath(path, key)} name={key} expanded={expanded} />)}
      {kids.length > limit && <button className="json-more" onClick={() => setLimit(limit + 200)}>{t.more} ({kids.length - limit})</button>}
    </div>}
  </div>
}

export function JsonTree({ root, expanded, ...context }: JsonContext & { root: JsonNode; expanded: boolean }) {
  return <div className="json-scroll json-tree">
    <Branch {...context} node={root} name="$" path="$" expanded={expanded} />
  </div>
}
