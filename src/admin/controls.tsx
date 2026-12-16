import { useId, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { ChevronDown, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { type Settings, type Lead } from '../types'

export const titles = {
  overview: 'Overview',
  inbox: 'Enquiries',
  agenda: 'Schedule',
  insights: 'Analytics',
  pricing: 'Plans & pricing',
  brand: 'Brand & contact',
  content: 'Page content',
  questions: 'FAQs',
  policies: 'Legal pages',
  account: 'Account',
}
export type View = keyof typeof titles
export const editorViews = ['pricing', 'brand', 'content', 'questions', 'policies']
export type EditorView = 'pricing' | 'brand' | 'content' | 'questions' | 'policies'
export type Update = (action: (s: Settings) => void) => void
export type Editors = { value: Settings; update: Update }
export type Toast = (message: string) => void
export type ShowLead = (lead: Lead) => void
export function when(iso: string, year = false) {
  return iso
    ? new Date(iso).toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        ...(year && { year: 'numeric' }),
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : '—'
}
export const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
export function shortDay(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}
export const planLabel = (l: Lead, settings: Settings) =>
  settings.plans.find((p) => p.id === l.packageId)?.title || 'Not specified'
export function PanelIntro({
  title,
  children,
  actions,
}: {
  title: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="admin-intro">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      {actions && <div className="panel-actions">{actions}</div>}
    </div>
  )
}
export function Field({
  label,
  help,
  area = false,
  rows = 3,
  value,
  onValue,
  className = '',
  children,
  ...rest
}: {
  label: string
  help?: string
  area?: boolean
  rows?: number
  value?: string
  onValue?: (v: string) => void
  children?: ReactNode
} & Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'children'>) {
  const id = useId()
  const attrs = {
    id,
    name: id,
    value,
    'aria-describedby': help ? id + '-helper' : undefined,
    onChange: (e: { target: { value: string } }) => onValue?.(e.target.value),
  }
  return (
    <div className={'field ' + className}>
      <label htmlFor={id}>{label}</label>
      {children ||
        (area ? (
          <textarea
            {...attrs}
            rows={rows}
            maxLength={rest.maxLength}
            required={rest.required}
            placeholder={rest.placeholder}
          />
        ) : (
          <input {...attrs} {...rest} />
        ))}
      {help && (
        <span className="panel-hint" id={id + '-helper'}>
          {help}
        </span>
      )}
    </div>
  )
}
export function PasswordInput({
  label,
  value,
  set,
  existing = false,
  optional = false,
}: {
  label: string
  value: string
  set: (v: string) => void
  existing?: boolean
  optional?: boolean
}) {
  const id = useId()
  const [show, change] = useState(false)
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password-box">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete={existing ? 'current-password' : 'new-password'}
          minLength={existing ? 1 : 12}
          maxLength={160}
          required={!optional}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
        <button
          type="button"
          aria-label={(show ? 'Hide ' : 'Show ') + label.toLowerCase()}
          onClick={() => change(!show)}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {!existing && (
        <span className="panel-hint">
          At least 12 characters.{optional && ' Leave blank to keep your password.'}
        </span>
      )}
    </div>
  )
}
export function Box({
  title,
  children,
  detail,
  extra,
  className = '',
}: {
  title?: string
  children: ReactNode
  detail?: string
  extra?: ReactNode
  className?: string
}) {
  return (
    <section className={`admin-box ${className}`}>
      {(title || extra) && (
        <div className="box-head">
          <div>
            <h2>{title}</h2>
            {detail && <p>{detail}</p>}
          </div>
          {extra}
        </div>
      )}
      {children}
    </section>
  )
}
export function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  const [expanded, set] = useState(defaultOpen)
  const id = useId()
  return (
    <section className="admin-box edit-group">
      <h2>
        <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => set(!expanded)}>
          {title}
          <ChevronDown size={19} />
        </button>
      </h2>
      <div hidden={!expanded} id={id}>
        <div className="admin-fields">{children}</div>
      </div>
    </section>
  )
}
export function Busy() {
  return <LoaderCircle size={18} className="spin" />
}
export function Pills({
  options,
  index,
  choose,
  label,
}: {
  options: string[]
  index: number
  choose: (n: number) => void
  label: string
}) {
  return (
    <div className="admin-pills" role="group" aria-label={label}>
      {options.map((n, i) => (
        <button key={i} type="button" aria-pressed={index === i} onClick={() => choose(i)}>
          {n}
        </button>
      ))}
    </div>
  )
}
export function StatusPill({ status }: { status: Lead['status'] }) {
  return <span className={'lead-status s-' + status.toLowerCase().replace(' ', '-')}>{status}</span>
}
