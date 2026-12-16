import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Wordmark, errorText, request } from '../shared'
import { type LoginState, type Brand } from '../types'
import { Box, Busy, Field, PanelIntro, PasswordInput, type Toast } from './controls'

export function Access({
  brand,
  setup,
  enter,
  message,
}: {
  brand: Brand
  setup: boolean
  enter: (state: LoginState) => void
  message: string
}) {
  const [password, setPass] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState(message)
  const [sending, setSending] = useState(false)
  const [blocked, setBlocked] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      await request('/api/owner/' + (setup ? 'setup' : 'login'), 'POST', { email, password, code })
      const verified = await request<LoginState>('/api/owner/session')
      if (!verified.authenticated) {
        setBlocked(true)
        setError(
          'Your browser did not keep the sign-in cookie. Open the owner area in a new tab and sign in with your email and password.',
        )
        return
      }
      enter(verified)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSending(false)
    }
  }
  return (
    <main className="owner-auth dark">
      <div className="wrap auth-nav">
        <Wordmark brand={brand} />
        <a href="/">
          <ArrowLeft size={16} /> Back to site
        </a>
      </div>
      <div className="auth-body">
        <section className="access-panel">
          <div className="access-lock">
            <LockKeyhole size={24} />
          </div>
          <h1>{setup ? 'Set up your dashboard' : 'Owner sign-in'}</h1>
          {setup ? (
            <p>
              Find the one-time code in <strong>owner-setup.txt</strong> in your private website workspace.
              Choose a sign-in email and password for this site.
            </p>
          ) : (
            <p>Manage your website, pricing and enquiries.</p>
          )}
          <form onSubmit={submit}>
            {setup && (
              <Field
                label="One-time setup code"
                value={code}
                onValue={setCode}
                autoComplete="one-time-code"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            )}
            <Field
              label="Sign-in email"
              value={email}
              onValue={setEmail}
              type="email"
              autoComplete="username"
              required
            />
            <PasswordInput
              value={password}
              set={setPass}
              label={setup ? 'Create password' : 'Password'}
              existing={!setup}
            />
            {error && (
              <div role="alert" className="form-error">
                {error}
              </div>
            )}
            {blocked ? (
              <a className="btn btn-blue" href="/admin" target="_blank" rel="noopener noreferrer">
                Open owner area <ArrowRight />
              </a>
            ) : (
              <button disabled={sending} className="btn btn-blue">
                {setup ? 'Create owner account' : 'Sign in'} {sending ? <Busy /> : <ArrowRight />}
              </button>
            )}
          </form>
          {!setup && (
            <details>
              <summary>Forgot your password?</summary>Access the private server files and follow the owner
              recovery steps in README.md. No reset requests are sent by email.
            </details>
          )}
        </section>
      </div>
      <p className="auth-foot">
        <ShieldCheck size={15} />
        Private owner access
      </p>
    </main>
  )
}
export function Account({
  email,
  updateEmail,
  toast,
}: {
  email: string
  updateEmail: (v: string) => void
  toast: Toast
}) {
  const [username, setUsername] = useState(email)
  const [password, setPass] = useState('')
  const [repeat, setRepeat] = useState('')
  const [current, setCurrent] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function save(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== repeat) {
      setError('Please enter the same new password twice.')
      return
    }
    setSaving(true)
    try {
      const res = await request<{ email: string }>('/api/owner/account', 'PUT', {
        email: username,
        currentPassword: current,
        password,
      })
      updateEmail(res.email)
      setUsername(res.email)
      setPass('')
      setRepeat('')
      setCurrent('')
      toast('Account saved. Other sessions were signed out.')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSaving(false)
    }
  }
  return (
    <>
      <PanelIntro title="Owner account">Manage access to this private dashboard.</PanelIntro>
      <Box
        title="Login details"
        className="account-box"
        detail="Your sign-in email is private. Publish a contact email under Brand & contact instead."
      >
        <form onSubmit={save}>
          <Field
            label="Sign-in email"
            value={username}
            type="email"
            required
            onValue={setUsername}
            autoComplete="username"
          />
          <PasswordInput value={current} set={setCurrent} existing label="Current password" />
          <PasswordInput value={password} set={setPass} optional label="New password" />
          {password && <PasswordInput value={repeat} set={setRepeat} label="Repeat new password" />}
          <p className="panel-hint">
            Saving will sign out all other sessions. Your current session will be renewed.
          </p>
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          <button className="btn btn-blue btn-sm" disabled={saving}>
            {saving ? <Busy /> : <KeyRound size={17} />}Save account
          </button>
        </form>
      </Box>
    </>
  )
}
