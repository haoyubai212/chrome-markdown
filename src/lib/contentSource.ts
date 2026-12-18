import type { CapturedFile } from './singleFile'
import { isDocumentFile, isJsonFile } from './paths'

function decodePathSegment(segment: string): string {
  try { return decodeURIComponent(segment) } catch { return segment }
}

export function captureDocument(sourceHref: string, sourceDocument: Document): CapturedFile | null {
  const source = new URL(sourceHref)
  if (source.protocol !== 'file:' || !isDocumentFile(source.pathname)) return null
  const text = sourceDocument.querySelector('pre')?.textContent ?? sourceDocument.body?.innerText ?? ''
  if (!text && !isJsonFile(source.pathname)) return null
  source.hash = ''
  source.search = ''
  const segments = source.pathname.split('/').filter(Boolean).map(decodePathSegment)
  return {
    name: segments.at(-1) || 'document.md',
    parentName: segments.at(-2) || '本地文件',
    text,
    sourceUrl: source.href,
  }
}
