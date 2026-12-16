import Database from 'better-sqlite3'
import { mkdirSync, writeFileSync, existsSync, chmodSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { Request, Response, NextFunction } from 'express'
import type { Settings, Lead, EventName } from '../src/types'
import { defaults } from './defaults'
import { settingsSchema } from './schemas'

export const dataDir = resolve(process.env.DATA_DIR || 'data')
export const imageDir = resolve(dataDir, 'brand')
const codeFile = resolve(process.env.DATA_DIR || '.', 'owner-setup.txt')
mkdirSync(imageDir, { recursive: true, mode: 0o700 })
const dbFile = resolve(dataDir, 'website.sqlite')
export const db = new Database(dbFile)
chmodSync(dbFile, 0o600)
db.pragma('busy_timeout = 4000')
db.pragma('foreign_keys = ON')
db.pragma('secure_delete = ON')
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK (id=1), json TEXT NOT NULL, version INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS owner (id INTEGER PRIMARY KEY CHECK (id=1), email TEXT NOT NULL, salt TEXT NOT NULL, password TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS activation (id INTEGER PRIMARY KEY CHECK (id=1), digest TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT, receipt TEXT UNIQUE NOT NULL,
    kind TEXT NOT NULL, name TEXT NOT NULL, mobile TEXT NOT NULL, email TEXT NOT NULL, institute TEXT NOT NULL,
    students INTEGER, packageId TEXT NOT NULL, message TEXT NOT NULL, preferred TEXT NOT NULL,
    created TEXT NOT NULL, updated TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'New', notes TEXT NOT NULL DEFAULT '', nextAction TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS follow_up ON leads(nextAction);
  CREATE TABLE IF NOT EXISTS traffic (
    day TEXT PRIMARY KEY, pageView INTEGER DEFAULT 0, tour INTEGER DEFAULT 0, pricing INTEGER DEFAULT 0,
    openForm INTEGER DEFAULT 0, whatsapp INTEGER DEFAULT 0, email INTEGER DEFAULT 0
  );
`)
if (!db.prepare('SELECT 1 FROM settings WHERE id=1').get()) {
  db.prepare('INSERT INTO settings VALUES (1,?,1)').run(JSON.stringify(settingsSchema.parse(defaults)))
}
export function getConfig(): { settings: Settings; version: number } {
  const row = db.prepare('SELECT json,version FROM settings WHERE id=1').get() as {
    json: string
    version: number
  }
  return { settings: JSON.parse(row.json), version: row.version }
}
export function getOwner() {
  return db.prepare('SELECT * FROM owner WHERE id=1').get() as
    | { email: string; salt: string; password: string }
    | undefined
}
export function getLeads() {
  return db
    .prepare(
      'SELECT id,kind,name,mobile,email,institute,students,packageId,message,preferred,created,updated,status,notes,nextAction FROM leads ORDER BY id DESC',
    )
    .all() as Lead[]
}
export function getTraffic() {
  return db.prepare(`SELECT * FROM traffic WHERE day >= date('now','-30 days') ORDER BY day`).all()
}
// Only the caller's allow-listed event name may be used as a column.
export function countEvent(event: EventName) {
  db.prepare(
    `INSERT INTO traffic(day,${event}) VALUES (date('now'),1) ON CONFLICT(day) DO UPDATE SET ${event}=${event}+1`,
  ).run()
}
const digest = (value: string) => createHash('sha256').update(value).digest('hex')
const equal = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))
export function hashPassword(value: string, salt: string): Promise<string> {
  return new Promise((res, rej) =>
    scrypt(value, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (err, hash) =>
      err ? rej(err) : res(hash.toString('hex')),
    ),
  )
}
export async function passwordMatches(value: string, owner: NonNullable<ReturnType<typeof getOwner>>) {
  return equal(await hashPassword(value, owner.salt), owner.password)
}
function createSetup() {
  const code = randomBytes(18).toString('base64url')
  writeFileSync(
    codeFile,
    `Private owner setup — keep this file off the public web.\n\nOpen /admin on your website and enter this one-time code:\n\n${code}\n\nUse your own sign-in email and choose a password (12 or more characters).\nThis code expires when you create your owner account. The server then removes this file.\n`,
    { mode: 0o600 },
  )
  db.prepare('INSERT OR REPLACE INTO activation VALUES (1,?)').run(digest(code))
}
if (!getOwner() && (!existsSync(codeFile) || !db.prepare('SELECT 1 FROM activation').get())) createSetup()
export function validSetup(code: string) {
  const row = db.prepare('SELECT digest FROM activation WHERE id=1').get() as { digest: string } | undefined
  return !getOwner() && !!row && equal(digest(code), row.digest)
}
export function finishSetup(email: string, salt: string, hash: string) {
  db.transaction(() => {
    db.prepare('INSERT INTO owner VALUES(1,?,?,?)').run(email, salt, hash)
    db.prepare('DELETE FROM activation').run()
  })()
  try {
    rmSync(codeFile, { force: true })
  } catch {
    console.warn('Remove the expired owner setup file manually.')
  }
}
const duration = 12 * 60 * 60 * 1000
function cookieDigest(req: Request) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)owner_session=([\w-]{43})(?:;|$)/)?.[1]
  return token && digest(token)
}
export function authenticated(req: Request) {
  const v = cookieDigest(req)
  return !!v && !!db.prepare('SELECT 1 FROM sessions WHERE digest=? AND expires>?').get(v, Date.now())
}
export function guard(req: Request, res: Response, next: NextFunction) {
  if (!authenticated(req))
    return res.status(401).json({ message: 'Sign in to your owner account to continue.' })
  next()
}
function cookieOptions(req: Request) {
  const tls = req.secure || process.env.COOKIE_SECURE === '1' || req.hostname.endsWith('.e2b.app')
  const embedded = tls && process.env.SELF_FRAME_ONLY !== '1'
  return {
    httpOnly: true,
    path: '/api/owner',
    secure: tls,
    sameSite: embedded ? ('none' as const) : ('lax' as const),
    partitioned: embedded,
  }
}
export function setSession(req: Request, res: Response) {
  const token = randomBytes(32).toString('base64url')
  db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now())
  db.prepare('INSERT INTO sessions VALUES (?,?)').run(digest(token), Date.now() + duration)
  res.cookie('owner_session', token, { ...cookieOptions(req), maxAge: duration })
}
export function revoke(req: Request, res: Response) {
  db.prepare('DELETE FROM sessions WHERE digest=?').run(cookieDigest(req) || '')
  res.clearCookie('owner_session', cookieOptions(req))
}
