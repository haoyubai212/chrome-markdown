import type { LoadedDocument } from '../types'

export type CapturedFile = {
  name: string
  parentName: string
  text: string
  sourceUrl: string
  lastModified?: number
}

export function toLoadedDocument(file: CapturedFile): LoadedDocument {
  return {
    path: file.name,
    name: file.name,
    text: file.text,
    lastModified: file.lastModified ?? Date.now(),
    sourceUrl: file.sourceUrl,
  }
}

export function relativePathFromSource(sourceUrl: string, directoryName: string): string | null {
  try {
    const segments = new URL(sourceUrl).pathname.split('/').filter(Boolean).map(decodeURIComponent)
    const rootIndex = segments.lastIndexOf(directoryName)
    if (rootIndex === -1 || rootIndex === segments.length - 1) return null
    return segments.slice(rootIndex + 1).join('/')
  } catch {
    return null
  }
}
