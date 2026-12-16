import express, { Router, type RequestHandler } from 'express'
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { rateLimit } from 'express-rate-limit'
import sharp from 'sharp'
import { events, type EventName, type PolicyId } from '../src/types'
import { checkLead } from '../src/lead'
import {
  authenticated,
  countEvent,
  db,
  finishSetup,
  getConfig,
  getLeads,
  getOwner,
  getTraffic,
  guard,
  hashPassword,
  imageDir,
  passwordMatches,
  revoke,
  setSession,
  validSetup,
} from './store'
import {
  changeSchema,
  fieldErrors,
  inquirySchema,
  loginSchema,
  ownerSchema,
  publishSchema,
  updateSchema,
} from './schemas'

export const api = Router()
function limit(minutes: number, count: number, skipSuccessfulRequests = false): RequestHandler {
  return rateLimit({
    windowMs: minutes * 60000,
    limit: count,
    skipSuccessfulRequests,
    legacyHeaders: false,
    standardHeaders: 'draft-8',
    message: { message: 'Too many requests. Please wait a little and try again.' },
  })
}
const signInLimit = limit(15, 10, true)
api.use((req, res, next) => {
  res.set('Cache-Control', 'private, no-store')
  if (
    req.method !== 'GET' &&
    (req.header('X-Website') !== '1' ||
      !req.is('application/json') ||
      (req.header('Sec-Fetch-Site') && !['same-origin', 'none'].includes(req.header('Sec-Fetch-Site')!)))
  ) {
    return res.status(403).json({ message: 'Submit this form from our website.' })
  }
  next()
})
api.use('/owner/logo', guard, express.json({ limit: '2mb' }))
api.use(express.json({ limit: '384kb' }))
api.post('/count', limit(1, 150), (req, res) => {
  if (!events.includes(req.body?.event)) return res.sendStatus(400)
  countEvent(req.body.event as EventName)
  res.status(204).end()
})
api.post('/inquiries', limit(10, 12), (req, res) => {
  const form = inquirySchema.safeParse(req.body)
  if (!form.success)
    return res
      .status(400)
      .json({ message: 'Please check the form and submit it again.', fields: fieldErrors(form.error) })
  const input = form.data
  const fields = checkLead(input, input.kind)
  if (Object.keys(fields).length)
    return res.status(422).json({ message: 'Some fields need attention.', fields })
  const now = new Date().toISOString()
  const result = db
    .prepare(
      `INSERT INTO leads (receipt,kind,name,mobile,email,institute,students,packageId,message,preferred,created,updated)
    VALUES(@receipt,@kind,@name,@mobile,@email,@institute,@students,@packageId,@message,@preferred,@now,@now)
    ON CONFLICT(receipt) DO NOTHING`,
    )
    .run({
      ...input,
      now,
      preferred: input.preferred ? new Date(input.preferred).toISOString() : '',
      students: input.students ? Number(input.students) : null,
    })
  if (!result.changes) {
    const exists = db
      .prepare(
        `SELECT 1 FROM leads WHERE receipt=@receipt AND email=@email AND name=@name AND kind=@kind AND mobile=@mobile AND message=@message AND institute=@institute AND packageId=@packageId AND preferred=@preferred AND students IS @students`,
      )
      .get({
        ...input,
        students: input.students ? Number(input.students) : null,
        preferred: input.preferred ? new Date(input.preferred).toISOString() : '',
      })
    if (!exists) return res.status(409).json({ message: 'Please reopen this form and try again.' })
  }
  res.status(result.changes ? 201 : 200).json({ saved: true })
})
api.get('/owner/session', (req, res) => {
  const owner = getOwner()
  const ok = authenticated(req)
  res.json({ authenticated: ok, setup: !owner, email: ok ? owner?.email : undefined })
})
api.post('/owner/setup', signInLimit, async (req, res) => {
  const form = ownerSchema.safeParse(req.body)
  if (!form.success)
    return res
      .status(422)
      .json({ message: 'Enter a valid sign-in email, a setup code and a password of 12–160 characters.' })
  const { email, password, code } = form.data
  if (!validSetup(code))
    return res.status(403).json({ message: 'The setup code is not valid or has already been used.' })
  const salt = randomBytes(20).toString('hex')
  const hash = await hashPassword(password, salt)
  if (!validSetup(code))
    return res.status(409).json({ message: 'Owner setup is already complete. Sign in instead.' })
  finishSetup(email, salt, hash)
  setSession(req, res)
  res.status(201).json({ authenticated: true, setup: false, email })
})
api.post('/owner/login', signInLimit, async (req, res) => {
  const form = loginSchema.safeParse(req.body)
  const owner = getOwner()
  if (
    !owner ||
    !form.success ||
    !(await passwordMatches(form.data.password, owner)) ||
    form.data.email !== owner.email ||
    getOwner()?.password !== owner.password
  ) {
    return res.status(401).json({ message: 'The email address or password is incorrect.' })
  }
  setSession(req, res)
  res.json({ authenticated: true, setup: false, email: owner.email })
})
api.post('/owner/logout', (req, res) => {
  revoke(req, res)
  res.json({ signedOut: true })
})
api.use('/owner', guard)
api.get('/owner/dashboard', (_req, res) => {
  res.json({ ...getConfig(), leads: getLeads(), traffic: getTraffic() })
})
api.put('/owner/settings', (req, res) => {
  const form = publishSchema.safeParse(req.body)
  if (!form.success)
    return res.status(422).json({ message: 'Some settings need attention.', fields: fieldErrors(form.error) })
  const { settings, version } = form.data
  if (settings.brand.logo && !existsSync(join(imageDir, settings.brand.logo.slice(7))))
    return res.status(400).json({ message: 'Please upload the logo again.' })
  const old = getConfig().settings
  for (const [id, policy] of Object.entries(settings.policies)) {
    const prior = old.policies[id as PolicyId]
    const unchanged = prior.text === policy.text && prior.reviewed === policy.reviewed
    policy.date = unchanged ? prior.date : new Date().toISOString().slice(0, 10)
  }
  const result = db
    .prepare('UPDATE settings SET json=?, version=version+1 WHERE id=1 AND version=?')
    .run(JSON.stringify(settings), version)
  if (!result.changes)
    return res.status(409).json({
      message: 'Another tab published changes. Please reload before editing so those changes are preserved.',
    })
  res.json({ settings, version: version + 1 })
})
api.post('/owner/logo', limit(30, 40), async (req, res) => {
  const data = req.body?.image
  if (typeof data !== 'string' || !/^data:image\/(?:png|webp|jpeg);base64,/.test(data))
    return res.status(400).json({ message: 'Use a PNG, JPEG or WebP image.' })
  const output = randomBytes(12).toString('hex') + '.webp'
  try {
    const source = sharp(Buffer.from(data.split(',')[1], 'base64'), { limitInputPixels: 16000000 })
    const meta = await source.metadata()
    if (!meta.format || !['png', 'jpeg', 'webp'].includes(meta.format)) throw new Error()
    await source
      .rotate()
      .resize(256, 256, { fit: 'contain', background: '#00000000' })
      .webp({ quality: 92 })
      .toFile(join(imageDir, output))
  } catch {
    return res.status(400).json({
      message: 'Could not read this image. Use a PNG, JPEG or WebP smaller than 1 MB and 16 megapixels.',
    })
  }
  res.json({ url: '/brand/' + output })
})
api.patch('/owner/leads/:id', (req, res) => {
  const form = updateSchema.safeParse(req.body)
  if (!form.success) return res.status(422).json({ message: 'Check your follow-up date, status and notes.' })
  const { status, nextAction, notes, updated } = form.data
  if (status === 'Demo scheduled' && !nextAction)
    return res.status(422).json({ message: 'Choose the date and time of the demo.' })
  const now = new Date().toISOString()
  const changed = db
    .prepare('UPDATE leads SET status=?, nextAction=?, notes=?, updated=? WHERE id=? AND updated=?')
    .run(status, nextAction, notes, now, req.params.id, updated)
  if (!changed.changes)
    return res.status(409).json({ message: 'This request has changed. Refresh the inbox before editing.' })
  res.json({ status, nextAction, notes, updated: now })
})
api.delete('/owner/leads/:id', (req, res) => {
  const deleted = db
    .prepare('DELETE FROM leads WHERE id=? AND updated=?')
    .run(req.params.id, typeof req.body?.updated === 'string' ? req.body.updated : '')
  if (!deleted.changes)
    return res.status(409).json({ message: 'This request has changed. Refresh the inbox first.' })
  res.json({ deleted: true })
})
api.put('/owner/account', signInLimit, async (req, res) => {
  const form = changeSchema.safeParse(req.body)
  const owner = getOwner()
  if (!form.success || !owner)
    return res.status(422).json({
      message: 'Use a valid email and a new password of 12–160 characters, or leave the new password blank.',
    })
  if (!(await passwordMatches(form.data.currentPassword, owner)))
    return res.status(403).json({ message: 'The current password is incorrect.' })
  const salt = randomBytes(20).toString('hex')
  const hash = await hashPassword(form.data.password || form.data.currentPassword, salt)
  if (!authenticated(req)) return res.status(401).json({ message: 'Your session expired.' })
  db.transaction(() => {
    db.prepare('UPDATE owner SET email=?,salt=?,password=? WHERE id=1').run(form.data.email, salt, hash)
    db.prepare('DELETE FROM sessions').run()
  })()
  setSession(req, res)
  res.json({ email: form.data.email })
})
api.use((_req, res) => {
  res.status(404).json({ message: 'This API route does not exist.' })
})
