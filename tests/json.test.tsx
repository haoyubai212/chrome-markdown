import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { JsonReader } from '../src/components/JsonReader'
import { childPath, compareCells, display, entries, literal, parseJson, pretty, readable } from '../src/lib/json'
import { captureDocument } from '../src/lib/contentSource'
import { isAllowedLocalTarget, parseChromeDirectoryIndex } from '../src/lib/localFiles'
import { buildTree } from '../src/lib/filesystem'
import { isDocumentFile, isMarkdownFile } from '../src/lib/paths'

const records = '[{"name":"A","id":9007199254740993},{"id":9007199254740992,"name":"B","extra":"<p>one<br>two</p>"}]'
const render = (source: string) => renderToStaticMarkup(<JsonReader language="zh" fontSize={18} source={source} />)

describe('JSON model and reader', () => {
  it('uses shared keys, preserving optional fields and original indexes', () => {
    const { mode, table } = parseJson(records)
    expect(mode).toBe('table')
    expect(table?.columns).toEqual(['name', 'id', 'extra'])
    expect(table?.rows[1].index).toBe(1)
    expect(render(records)).toContain('one · two')
  })
  it.each(['{}', '[]', '[1,2]', '[{}, null]', 'false', 'null', '"hello"', '[{"a":1},{"b":2}]', '{"a":[{"b":2}]}'])('shows %s as a tree', source => {
    expect(parseJson(source).mode).toBe('tree')
    expect(render(source)).toContain('json-tree')
  })
  it.each(['', '  ', '{"a":1,}', '[1,]', '/* comment */ {}', 'null true', '01', '{"x":"\\q"}', '[1e]'])('rejects invalid %j', source => {
    expect(parseJson(source).mode).toBe('raw')
    expect(render(source)).toContain('json-error-point')
  })
  it('marks the first malformed value with CRLF line and column', () => {
    expect(parseJson('{\r\n  "x": ]}').problem).toMatchObject({ line: 2, column: 8 })
  })
  it('keeps duplicate fields, exact number lexemes and escaped strings through formatting', () => {
    const source = '[{"a":-0,"a":1e+4,"x":"\\u4e2d"},{"a":2}]'
    const result = parseJson(source)
    expect(result.table).toBeNull()
    expect(entries(result.root!.children![0])).toHaveLength(3)
    expect(pretty(source)).toContain('"a": -0,')
    expect(pretty(source)).toContain('"a": 1e+4')
    expect(pretty(source)).toContain('"\\u4e2d"')
  })
  it('does not round big ids for display, sorting, or copying', () => {
    const [a, b] = parseJson(records).table!.rows.map(r => r.cells.get('id')!)
    expect(compareCells(records, a, b)).toBe(1)
    expect(display(records, a)).toBe('9007199254740993')
    expect(literal(records, a)).toBe('9007199254740993')
  })
  it('escapes keys in nested JSON paths', () => {
    expect(childPath(childPath('$', 5), 'a.b"c')).toBe('$[5]["a.b\\"c"]')
    expect(childPath('$', 'name')).toBe('$.name')
  })
  it('renders untrusted strings and keys as text', () => {
    expect(readable('<p>one</p><p>two<br/>three</p>')).toBe('one\ntwo\nthree')
    const html = render('[{"__proto__":"<img src=x>"},{"__proto__":"<script>alert(1)</script>"}]')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<script')
    expect(html).toContain('__proto__')
  })
})

describe('JSON local entry points', () => {
  it('keeps JSON distinct from Markdown and accepts an empty local file', () => {
    expect(isDocumentFile('sample.JsOn')).toBe(true)
    expect(isMarkdownFile('sample.json')).toBe(false)
    expect(isDocumentFile('sample.jsonl')).toBe(false)
    const doc = document.implementation.createHTMLDocument()
    doc.body.innerHTML = '<pre></pre><div class="json-formatter-container">Pretty-print</div>'
    expect(captureDocument('file:///docs/item.JSON#hash', doc)).toMatchObject({ text: '', sourceUrl: 'file:///docs/item.JSON' })
    expect(captureDocument('https://example.com/item.json', doc)).toBeNull()
  })
  it('indexes and reads JSON within the same local boundary', () => {
    const src = 'file:///docs/file.md'
    expect(parseChromeDirectoryIndex('addRow("data.json", "data.json", 0)', 'file:///docs/')[0].name).toBe('data.json')
    expect(isAllowedLocalTarget(src, 'file:///docs/sub/file.json', 'document')).toBe(true)
    expect(isAllowedLocalTarget(src, 'file:///other/file.json', 'document')).toBe(false)
    expect(isAllowedLocalTarget(src, 'file:///docs/%2f../file.json', 'document')).toBe(false)
    expect(isAllowedLocalTarget(src, 'file:///docs/file.json', 'asset')).toBe(false)
  })
  it('includes JSON in folders opened through the folder picker', async () => {
    const handle = { name: 'docs', async *entries() {
      for (const name of ['a.json', 'b.md', 'c.txt']) yield [name, { kind: 'file', name }]
    } } as unknown as FileSystemDirectoryHandle
    expect((await buildTree(handle, false)).children.map(n => n.name)).toEqual(['a.json', 'b.md'])
  })
})
