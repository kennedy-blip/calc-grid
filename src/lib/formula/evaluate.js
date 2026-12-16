const cellRef = /^\$?([A-Z]+)\$?([1-9][0-9]*)$/i

export function columnIndex(label) {
  let value = 0
  for (const char of label.toUpperCase()) value = value * 26 + char.charCodeAt(0) - 64
  return value - 1
}

export function parseA1(reference) {
  const match = cellRef.exec(reference)
  if (!match) return null
  return { column: columnIndex(match[1]), row: Number(match[2]) - 1 }
}

export function evaluateSimpleFormula(input, getCell = () => null) {
  const source = String(input ?? '').trim()
  if (!source.startsWith('=')) return source
  const expression = source.slice(1).trim()
  const reference = parseA1(expression)
  if (reference) return getCell(reference.row, reference.column) ?? ''
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(expression)) return Number(expression)
  if (/^TRUE$/i.test(expression)) return true
  if (/^FALSE$/i.test(expression)) return false
  return { error: '#NAME?', message: 'This formula is not implemented in the current starter engine.' }
}