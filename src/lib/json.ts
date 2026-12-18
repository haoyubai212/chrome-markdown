import { applyEdits, format, parseTree, printParseErrorCode, type Node, type ParseError } from 'jsonc-parser'

export type JsonNode = Node
export type JsonMode = 'table' | 'tree' | 'raw'
export type Row = { index: number; node: Node; cells: Map<string, Node> }
export type JsonProblem = { line: number; column: number; code: string }

export function entries(node: Node): [string | number, Node][] {
  return (node.children ?? []).map((child, i) => child.type === 'property'
    ? [child.children![0].value as string, child.children![1]] : [i, child])
}

export function literal(source: string, node: Node) {
  return source.slice(node.offset, node.offset + node.length)
}

export function pretty(source: string) {
  // Whitespace edits leave number tokens, duplicate keys and escape sequences intact.
  return applyEdits(source, format(source, undefined, { tabSize: 2, insertSpaces: true, eol: '\n' }))
}

export function childPath(parent: string, key: string | number) {
  if (typeof key === 'number') return `${parent}[${key}]`
  return /^[a-zA-Z_$][\w$]*$/.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`
}

export function display(source: string, node: Node): string {
  if (node.type === 'string') return node.value as string
  if (node.type === 'object') return `{ ${node.children?.length ?? 0} }`
  if (node.type === 'array') return `[ ${node.children?.length ?? 0} ]`
  return literal(source, node)
}

export function readable(text: string) {
  // Treat paragraph and break markers as line breaks, never as executable HTML.
  if (!/^\s*<p>/i.test(text) && !/<br\s*\/?>/i.test(text)) return text
  return text.replace(/<br\s*\/?>|<\/p>\s*<p>/gi, '\n').replace(/^\s*<p>|<\/p>\s*$/gi, '')
}

export function titleFor(node: Node) {
  if (node.type !== 'object') return ''
  const fields = entries(node)
  for (const pattern of [/^(name|title|label|名称|标题)$/i, /[_-](name|title)$/i, /^(id|key)$|_id$/i]) {
    const value = fields.find(([key, v]) => pattern.test(String(key)) && v.type === 'string' && v.value)?.[1]
    if (value) return value.value as string
  }
  return ''
}

function tableFor(root: Node) {
  if (root.type !== 'array' || !root.children?.length) return null
  const counts = new Map<string, number>()
  const rows: Row[] = []
  for (const [index, node] of root.children.entries()) {
    if (node.type !== 'object') return null
    const cells = new Map<string, Node>()
    for (const [key, value] of entries(node)) {
      const name = String(key)
      if (cells.has(name)) return null // A table cannot represent duplicate keys faithfully.
      cells.set(name, value)
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
    rows.push({ index, node, cells })
  }
  if (!counts.size) return null
  const columns = [...counts.keys()]
  const shared = columns.filter(key => counts.get(key)! >= rows.length * 0.8)
  const similar = rows.length > 1 && shared.length > 0 && shared.length >= columns.length / 2
  return { columns, rows, similar }
}

export function parseJson(source: string) {
  let root: Node | undefined
  const errors: ParseError[] = []
  let problem: JsonProblem | undefined
  try {
    root = parseTree(source, errors, { disallowComments: true, allowTrailingComma: false })
    if (errors.length || !root) {
      const first = errors[0]
      const prefix = source.slice(0, first?.offset ?? 0).split(/\r\n?|\n/)
      problem = { line: prefix.length, column: prefix.at(-1)!.length + 1, code: first ? printParseErrorCode(first.error) : 'ValueExpected' }
      root = undefined
    }
  } catch {
    // Extremely deep input can exceed the parser's stack. Keep the original accessible.
    problem = { line: 1, column: 1, code: 'DepthLimit' }
  }
  const table = root && tableFor(root)
  const mode: JsonMode = !root ? 'raw' : table?.similar ? 'table' : 'tree'
  return { root, table, problem, mode }
}

export function compareCells(source: string, a?: Node, b?: Node) {
  if (!a || !b) return Number(!!a) - Number(!!b)
  if (a.type === 'number' && b.type === 'number') {
    const x = literal(source, a), y = literal(source, b)
    if (/^-?\d+$/.test(x) && /^-?\d+$/.test(y)) {
      const left = BigInt(x), right = BigInt(y)
      return left < right ? -1 : left > right ? 1 : 0
    }
    return Number(x) - Number(y)
  }
  return display(source, a).localeCompare(display(source, b), undefined, { numeric: true })
}
