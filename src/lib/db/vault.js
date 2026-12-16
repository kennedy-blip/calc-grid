const DB_NAME = 'calc-grid-vault'
const DB_VERSION = 1
const STORES = ['workbooks', 'sheets', 'cells', 'revisions', 'vaultState']

export function openVault() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) return reject(new Error('IndexedDB is unavailable in this browser.'))
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => {
      const db = request.result
      const actual = [...db.objectStoreNames]
      if (actual.length !== STORES.length || STORES.some(name => !actual.includes(name))) {
        db.close()
        reject(new Error('Vault schema mismatch: expected exactly five object stores.'))
        return
      }
      resolve(db)
    }
    request.onerror = () => reject(request.error ?? new Error('Could not open local workbook vault.'))
  })
}

export const vaultStoreNames = [...STORES]