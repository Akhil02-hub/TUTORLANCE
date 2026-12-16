import Database from 'better-sqlite3'
import { resolve } from 'node:path'
if (!process.argv.includes('--confirm')) {
  console.error(
    'Stop the site. This removes its owner login and all sessions, not content or leads. Run npm run owner:reset -- --confirm to proceed.',
  )
  process.exit(1)
}
const db = new Database(resolve(process.env.DATA_DIR || 'data', 'website.sqlite'), { fileMustExist: true })
db.exec('BEGIN; DELETE FROM owner; DELETE FROM sessions; DELETE FROM activation; COMMIT;')
db.close()
console.log('Restart the site to create a fresh private owner-setup.txt.')
