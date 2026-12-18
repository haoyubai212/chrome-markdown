import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, Copy, ListTree, Table2 } from 'lucide-react'
import { copyText } from '../lib/clipboard'
import { parseJson, type JsonMode } from '../lib/json'
import { issueLabel, labels } from '../lib/jsonLabels'
import type { Language } from '../types'
import { JsonSource } from './JsonSource'
import { JsonTable } from './JsonTable'
import { JsonTree } from './JsonTree'

type Props = { source: string; language: Language; fontSize: number }
const modes = { table: Table2, tree: ListTree }
type View = Exclude<JsonMode, 'raw'>

export function JsonReader({ source, language, fontSize }: Props) {
  const t = labels(language)
  const { root, mode: initial, problem, table } = useMemo(() => parseJson(source), [source])
  const [choice, choose] = useState<View>()
  const mode = !root || (choice === 'table' && !table) ? initial : choice ?? initial
  const [expanded, expand] = useState({ all: false, version: 0 })
  const [wrap, setWrap] = useState(true)
  const [notice, setNotice] = useState('')
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  async function copy(value: string) {
    const success = await copyText(value).catch(() => false)
    setNotice(success ? t.copied : t.failed)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(''), 1500)
  }
  const context = { source, t, copy }
  const tabs = table && (
    <div className="setting-segmented json-tabs">
      {(Object.keys(modes) as View[]).map(key => {
        const Icon = modes[key]
        return <button key={key} aria-pressed={key === mode} className={key === mode ? 'is-active' : ''} onClick={() => choose(key)}><Icon size={15} />{t[key]}</button>
      })}
    </div>
  )
  return <main className="json-reader" style={{ '--json-font': `${fontSize * 0.8}px` } as React.CSSProperties}>
    {mode === 'table' && table && <JsonTable {...context} rows={table.rows} columns={table.columns} tabs={tabs} />}
    {mode === 'tree' && root && <>
      <div className="json-bar">
        {tabs}
        <span className="json-count">{root.type} · {root.children?.length ?? 0} {root.type === 'array' ? t.rows : t.fields}</span>
        <div className="json-actions">
          {[true, false].map(all => <button key={String(all)} onClick={() => expand({ all, version: expanded.version + 1 })}>{all ? t.expand : t.collapse}</button>)}
        </div>
      </div>
      <JsonTree {...context} root={root} key={expanded.version} expanded={expanded.all} />
    </>}
    {problem && <>
      <div className="error-banner json-error-bar" role="alert">
        <AlertCircle size={16} />
        <span>{problem.code === 'DepthLimit' ? t.depth : <>{t.invalid} · {language === 'zh' ? `第 ${problem.line} 行，第 ${problem.column} 列` : `Line ${problem.line}, column ${problem.column}`} · {issueLabel(problem.code, language)}</>}</span>
        <div className="json-actions">
          <label><input type="checkbox" checked={wrap} onChange={e => setWrap(e.target.checked)} />{t.wrap}</label>
          <button onClick={() => copy(source)}><Copy size={15} />{t.copy}</button>
        </div>
      </div>
      <JsonSource text={source} problem={problem} wrap={wrap} />
    </>}
    {notice && <div className="json-notice" role="status">{notice}</div>}
  </main>
}
