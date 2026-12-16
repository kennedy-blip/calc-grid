import { readFileSync, existsSync } from 'node:fs'
const required = ['src/App.vue', 'src/lib/formula/evaluate.js', 'src/lib/db/vault.js', 'index.html']
for (const path of required) {
  if (!existsSync(path)) throw new Error(`Missing required source: ${path}`)
}
const app = readFileSync('src/App.vue', 'utf8')
if (!app.includes('CALC-GRID') || !app.includes('openVault')) throw new Error('Application shell smoke check failed.')
console.log('Source smoke check passed.')