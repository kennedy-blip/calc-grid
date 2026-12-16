<script setup>
import { computed, onMounted, ref } from 'vue'
import { evaluateSimpleFormula } from './lib/formula/evaluate.js'
import { openVault } from './lib/db/vault.js'

const rows = 40
const columns = 18
const cells = ref({})
const active = ref({ row: 0, col: 0 })
const formulaInput = ref('')
const status = ref('Local workbook ready')
const role = ref('Standard')
const preview = ref('Desktop')
const theme = ref('Dark Obsidian')
const selected = computed(() => cells.value[key(active.value.row, active.value.col)] ?? '')
const columnName = n => {
  let out = ''
  for (n++; n; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + (n - 1) % 26) + out
  return out
}
const key = (row, col) => `${row}:${col}`
const address = (row, col) => `${columnName(col)}${row + 1}`
const display = (row, col) => {
  const raw = cells.value[key(row, col)] ?? ''
  if (!String(raw).startsWith('=')) return raw
  const result = evaluateSimpleFormula(raw, (r, c) => cells.value[key(r, c)] ?? '')
  return result && typeof result === 'object' && result.error ? result.error : result
}
function selectCell(row, col) {
  active.value = { row, col }
  formulaInput.value = cells.value[key(row, col)] ?? ''
}
function commitInput() {
  const id = key(active.value.row, active.value.col)
  if (formulaInput.value === '') delete cells.value[id]
  else cells.value[id] = formulaInput.value
  status.value = `Updated ${address(active.value.row, active.value.col)} locally`
}
function move(rowDelta, colDelta) {
  active.value = {
    row: Math.max(0, Math.min(999999, active.value.row + rowDelta)),
    col: Math.max(0, Math.min(16383, active.value.col + colDelta))
  }
  formulaInput.value = cells.value[key(active.value.row, active.value.col)] ?? ''
}
function onGridKey(event) {
  if (event.key === 'ArrowDown') { event.preventDefault(); commitInput(); move(1, 0) }
  if (event.key === 'ArrowUp') { event.preventDefault(); commitInput(); move(-1, 0) }
  if (event.key === 'ArrowRight' && event.target.tagName !== 'INPUT') { event.preventDefault(); move(0, 1) }
  if (event.key === 'ArrowLeft' && event.target.tagName !== 'INPUT') { event.preventDefault(); move(0, -1) }
  if (event.key === 'Enter') { event.preventDefault(); commitInput(); move(1, 0) }
}
onMounted(async () => {
  try { const db = await openVault(); db.close() }
  catch (error) { status.value = error.message }
})
</script>

<template>
  <main class="app-shell" :data-theme="theme">
    <header class="topbar">
      <div class="brand"><span class="brand-mark">▦</span><span>CALC-GRID</span><small>WORKBOOK STUDIO</small></div>
      <div class="toolbar">
        <select v-model="role" aria-label="Presentation role"><option>Standard</option><option>Pro</option><option>Admin</option></select>
        <select v-model="theme" aria-label="Theme"><option>Dark Obsidian</option><option>Daylight Frost</option><option>Darkroom Amber/Red</option><option>Eco-Glass</option></select>
        <button @click="preview = preview === 'Desktop' ? 'Mobile' : 'Desktop'">{{ preview }} · switch frame</button>
      </div>
    </header>
    <section class="workspace" :class="{ 'phone-preview': preview === 'Mobile' }">
      <div class="sheet-head">
        <div><span class="eyebrow">UNTITLED WORKBOOK</span><h1>Sheet 1 <span class="live-dot"></span></h1></div>
        <span class="local-pill">● LOCAL ONLY</span>
      </div>
      <div class="formula-row">
        <span class="name-box">{{ address(active.row, active.col) }}</span>
        <span class="fx">fx</span>
        <input v-model="formulaInput" aria-label="Formula bar" @keydown.enter.prevent="commitInput" @blur="commitInput" />
        <button @click="commitInput">Apply</button>
      </div>
      <div class="grid-wrap" @keydown="onGridKey">
        <table class="sheet-grid" aria-label="Spreadsheet grid">
          <thead><tr><th class="corner"></th><th v-for="col in columns" :key="col">{{ columnName(col - 1) }}</th></tr></thead>
          <tbody>
            <tr v-for="row in rows" :key="row"><th>{{ row }}</th><td v-for="col in columns" :key="col" :class="{ active: active.row === row - 1 && active.col === col - 1 }" @click="selectCell(row - 1, col - 1)">
              <input v-if="active.row === row - 1 && active.col === col - 1" v-model="formulaInput" :aria-label="`Cell ${address(row - 1, col - 1)}`" @keydown.enter.prevent="commitInput" @keydown.esc="formulaInput = selected" @blur="commitInput" />
              <span v-else>{{ display(row - 1, col - 1) }}</span>
            </td></tr>
          </tbody>
        </table>
      </div>
      <footer class="statusbar"><span>{{ status }}</span><span>1 sheet · offline-first · {{ role }} view</span></footer>
    </section>
    <p class="disclaimer">Starter build: advanced formula functions, undo history, import/export, charts, CRDT sync and native exchange are not yet implemented.</p>
  </main>
</template>