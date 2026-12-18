import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { JsonReader } from '../src/components/JsonReader'
import { copyText } from '../src/lib/clipboard'

vi.mock('../src/lib/clipboard', () => ({ copyText: vi.fn(async () => true) }))

it('copies source, JSON paths and long ids without using the system clipboard', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.createElement('div')
  const root = createRoot(host)
  const source = '[{"a.b":9007199254740993},{"a.b":2}]\r\n'
  const click = async (selector: string) => {
    const button = host.querySelector<HTMLButtonElement>(selector)
    expect(button).not.toBeNull()
    await act(async () => button!.click())
  }
  try {
    await act(async () => root.render(<JsonReader language="en" fontSize={18} source={source} />))
    await click('tbody tr')
    await click('dt button[title="Copy path"]')
    expect(copyText).toHaveBeenLastCalledWith('$[0]["a.b"]')
    await click('dt button[title="Copy value"]')
    expect(copyText).toHaveBeenLastCalledWith('9007199254740993')
    expect(host.querySelector('.json-details details')).toBeNull()
    const broken = '{"missing": }\r\n'
    await act(async () => root.render(<JsonReader language="en" fontSize={18} source={broken} />))
    await click('.json-actions > button')
    expect(copyText).toHaveBeenLastCalledWith(broken)
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('shares a single toolbar across table and tree without a filter and keeps sorting', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    await act(async () => root.render(<JsonReader source='[{"x":0},{"x":1},{"x":1}]' language="zh" fontSize={18} />))
    const bar = () => {
      expect(host.querySelectorAll('.json-bar')).toHaveLength(1)
      expect(host.querySelector('input[type=search]')).toBeNull()
      expect(host.textContent).not.toContain('复制结果')
      return host.querySelector<HTMLElement>('.json-bar')!
    }
    expect(bar().querySelector('.json-count')?.textContent).toBe('3 条记录 · 1 个字段')
    expect(bar().querySelector('select')).toBeNull()
    const sort = host.querySelector<HTMLButtonElement>('th:nth-child(2) button')!
    await act(async () => sort.click())
    await act(async () => sort.click())
    expect(host.querySelector('tbody tr td:nth-child(2)')?.textContent).toBe('1')
    expect(host.querySelectorAll('tbody tr')).toHaveLength(3)
    await act(async () => bar().querySelectorAll('button')[1].click())
    expect(bar().textContent).toContain('全部展开')
    expect(bar().querySelectorAll('.json-tabs button')).toHaveLength(2)
    expect(bar().textContent).not.toContain('原文')
    expect(host.querySelector('.json-source')).toBeNull()
    await act(async () => root.render(<JsonReader source='[1,]' language="zh" fontSize={18} />))
    expect(host.querySelector('.json-source')).not.toBeNull()
    expect(host.querySelector('.json-tabs')).toBeNull()
    await act(async () => root.render(<JsonReader source='{"ok":true}' language="zh" fontSize={18} />))
    expect(host.querySelector('.json-tree')).not.toBeNull()
    expect(host.querySelector('.json-source')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})
