import { useEffect, useRef, type ReactNode } from 'react'
import { type JsonProblem } from '../lib/json'

// Tokenize each visible line as text, including malformed JSON. Never evaluate markup.
function colorLine(line: string) {
  const tokens: ReactNode[] = []
  let end = 0
  for (const m of line.matchAll(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\b(?:true|false|null)\b/g)) {
    const start = m.index!
    if (start > end) tokens.push(line.slice(end, start))
    end = start + m[0].length
    const type = m[0][0] === '"' ? (/^\s*:/.test(line.slice(end)) ? 'key' : 'string') : m[0] === 'null' ? 'null' : /[tf]/.test(m[0][0]) ? 'boolean' : 'number'
    tokens.push(<span key={start} className={`json-${type}`}>{m[0]}</span>)
  }
  tokens.push(line.slice(end))
  return tokens
}

export function JsonSource({ text, problem, wrap }: { text: string; problem?: JsonProblem; wrap: boolean }) {
  const errorRef = useRef<HTMLSpanElement>(null)
  useEffect(() => { errorRef.current?.scrollIntoView?.({ block: 'center', inline: 'center' }) }, [text, problem])
  return <pre className={`json-scroll json-source${wrap ? ' wrap' : ''}`}>{text.split(/\r\n?|\n/).map((line, i) => {
    const error = problem?.line === i + 1 && problem.code !== 'DepthLimit'
    const start = error ? problem.column - 1 : 0
    return <span className={`json-row${error ? ' has-error' : ''}`} data-line={i+1} key={i}>{error
      ? <>{line.slice(0, start)}<span ref={errorRef} className="json-error-point">{line[start] || '\u200b'}</span>{line.slice(start + 1)}</>
      : colorLine(line)}</span>
  })}</pre>
}
