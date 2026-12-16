import Database from 'better-sqlite3'
import { resolve, join } from 'node:path'
import { mkdirSync, chmodSync, cpSync } from 'node:fs'
const source = resolve(process.env.DATA_DIR || 'data')
const parent = process.argv[2] && resolve(process.argv[2])
if (!parent || parent === source || parent.startsWith(source + '/')) {
  console.error('Provide a private backup directory outside DATA_DIR: npm run backup -- /private/backups')
  process.exit(1)
}
const dest = join(parent, new Date().toISOString().replace(/[:.]/g, '-'))
mkdirSync(dest, { recursive: true, mode: 0o700 })
const path = join(dest, 'website.sqlite')
const db = new Database(join(source, 'website.sqlite'), { readonly: true, fileMustExist: true })
await db.backup(path)
db.close()
chmodSync(path, 0o600)
const saved = new Database(path, { fileMustExist: true })
// Keep the owner and site but do not copy any working login sessions or bootstrap codes.
saved.exec('DELETE FROM sessions; DELETE FROM activation;')
if (saved.pragma('integrity_check', { simple: true }) !== 'ok') throw new Error('Backup verification failed.')
saved.close()
cpSync(join(source, 'brand'), join(dest, 'brand'), { recursive: true })
console.log(
  `Backup created at ${dest}. It contains private enquiries and the owner record; protect it accordingly.`,
)
