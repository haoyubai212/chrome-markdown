import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronUp, Copy, Link2, X } from 'lucide-react'
import { childPath, compareCells, display, entries, literal, pretty, readable, titleFor, type Row } from '../lib/json'
import type { JsonContext } from './JsonTree'

type TableProps = JsonContext & { rows: Row[]; columns: string[]; tabs: ReactNode }

function Details({ row, move, close, source, t, copy }: JsonContext & {
  row: Row; move: (delta: number) => void; close: () => void
}) {
  const path = `$[${row.index}]`
  const title = titleFor(row.node)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [close])
  return <aside className="json-details">
    <header>
      <button title={t.path} onClick={() => copy(path)}><code>{path}</code><Link2 size={14} /></button>
      <button title={t.value} onClick={() => copy(literal(source, row.node))}><Copy size={15} /></button>
      <button title={t.previous} onClick={() => move(-1)}><ChevronUp size={16} /></button>
      <button title={t.next} onClick={() => move(1)}><ChevronDown size={16} /></button>
      <button title={t.close} onClick={close}><X size={16} /></button>
    </header>
    {title && <h2>{title}</h2>}
    <dl>{entries(row.node).map(([k, node]) => <div key={node.offset}>
      <dt>{k || '""'}<span className="json-tools">
        <button title={t.path} onClick={() => copy(childPath(path, k))}><Link2 size={14} /></button>
        <button title={t.value} onClick={() => copy(literal(source, node))}><Copy size={14} /></button>
      </span></dt>
      <dd className={`json-${node.type}`}>{node.children ? pretty(literal(source, node)) : readable(display(source, node)) || '""'}</dd>
    </div>)}</dl>
  </aside>
}

export function JsonTable({ rows, columns, tabs, ...context }: TableProps) {
  const { t, source } = context
  const [order, setOrder] = useState<{ key: string | null; dir: number }>({ key: null, dir: 1 })
  const [selected, select] = useState<number>()
  const [limit, setLimit] = useState(200)
  const sortedRows = useMemo(() => {
    const { key, dir } = order
    if (key === null) return dir === 1 ? rows : [...rows].reverse()
    return [...rows].sort((a, b) => dir * compareCells(source, a.cells.get(key), b.cells.get(key)))
  }, [source, rows, order])
  const pos = sortedRows.findIndex(row => row.index === selected)
  const active = sortedRows[pos]
  function move(delta: number) {
    const next = (pos + delta + sortedRows.length) % sortedRows.length
    setLimit(current => Math.max(current, next + 1))
    select(sortedRows[next].index)
    requestAnimationFrame(() => document.querySelector('.json-table .selected')?.scrollIntoView({ block: 'nearest' }))
  }
  function header(key: string | null) {
    const sorted = order.key === key
    const Icon = sorted ? (order.dir > 0 ? ArrowUp : ArrowDown) : ArrowUpDown
    return <th key={key === null ? 'index' : `field-${key}`} aria-sort={sorted ? (order.dir > 0 ? 'ascending' : 'descending') : 'none'}>
      <button onClick={() => setOrder({ key, dir: sorted ? -order.dir : 1 })}>{key === null ? '#' : key || '""'}<Icon size={13} /></button>
    </th>
  }
  return <>
    <div className="json-bar">
      {tabs}
      <span className="json-count">{rows.length} {t.rows} · {columns.length} {t.fields}</span>
    </div>
    <div className="json-body">
      <div className="json-scroll">
        <table className="json-table"><thead><tr>{header(null)}{columns.map(header)}</tr></thead>
          <tbody>{sortedRows.slice(0, limit).map(row => <tr tabIndex={0} key={row.index} className={row === active ? 'selected' : ''}
            onKeyDown={e => { if (e.key === 'Enter') select(row.index) }} onClick={() => select(row.index)}>
            <td>{row.index}</td>{columns.map(key => {
              const node = row.cells.get(key)
              const text = node ? readable(display(source, node)) : '—'
              return <td className={`json-${node?.type ?? 'missing'}`} key={key}><div title={text}>{text.replace(/\r?\n/g, ' · ') || '""'}</div></td>
            })}
          </tr>)}</tbody>
        </table>
        {sortedRows.length > limit && <button className="json-more" onClick={() => setLimit(limit + 200)}>{t.more} ({sortedRows.length - limit})</button>}
      </div>
      {active && <Details {...context} key={active.index} row={active} move={move} close={() => select(undefined)} />}
    </div>
  </>
}
