import type { Language } from '../types'

const zh = {
  table: '表格', tree: '树形',
  copy: '复制', copied: '已复制', failed: '复制失败',
  path: '复制路径', value: '复制值', expand: '全部展开', collapse: '全部收起',
  close: '关闭详情', previous: '上一条', next: '下一条', more: '显示更多',
  rows: '条记录', fields: '个字段', invalid: 'JSON 格式错误',
  wrap: '自动换行', depth: '嵌套过深，已显示原文',
}
const en: typeof zh = {
  table: 'Table', tree: 'Tree',
  copy: 'Copy', copied: 'Copied', failed: 'Copy failed',
  path: 'Copy path', value: 'Copy value', expand: 'Expand all', collapse: 'Collapse all',
  close: 'Close details', previous: 'Previous', next: 'Next', more: 'Show more',
  rows: 'records', fields: 'fields', invalid: 'Invalid JSON',
  wrap: 'Wrap lines', depth: 'Too deeply nested. Showing source.',
}
export const labels = (language: Language) => language === 'zh' ? zh : en
export type JsonLabels = typeof zh

const problems: Record<string, string> = {
  InvalidSymbol: '无效的符号', InvalidNumberFormat: '无效的数字', PropertyNameExpected: '需要双引号包裹的字段名',
  ValueExpected: '缺少值', ColonExpected: '缺少冒号', CommaExpected: '缺少逗号', CloseBraceExpected: '缺少 }',
  CloseBracketExpected: '缺少 ]', EndOfFileExpected: '末尾有多余内容', InvalidCommentToken: 'JSON 不支持注释',
  UnexpectedEndOfComment: '注释未结束', UnexpectedEndOfString: '字符串未结束', UnexpectedEndOfNumber: '数字不完整',
  InvalidUnicode: '无效的 Unicode 转义', InvalidEscapeCharacter: '无效的转义字符', InvalidCharacter: '无效的字符',
}
export function issueLabel(code: string, language: Language) {
  return language === 'zh' ? problems[code] ?? code : code.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}
