import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const forbidden = new Set(['.ts', '.tsx', '.mts', '.cts'])
const ignored = new Set(['.git', 'node_modules', 'dist', 'android/.gradle'])
const errors = []
function walk(path) {
  for (const name of readdirSync(path)) {
    if (ignored.has(name)) continue
    const full = join(path, name)
    const stat = statSync(full)
    if (stat.isDirectory()) walk(full)
    else {
      const lower = name.toLowerCase()
      if ([...forbidden].some(ext => lower.endsWith(ext)) || lower === 'tsconfig.json') errors.push(full)
    }
  }
}
walk('.')
if (errors.length) {
  console.error('TypeScript gate failed:', errors.join(', '))
  process.exit(1)
}
console.log('TypeScript gate passed: no authored TypeScript files found.')