import { type CSSProperties, type ReactNode, useEffect, useRef, useId } from 'react'
import {
  Users,
  CalendarCheck2,
  Wallet,
  Bell,
  UserRoundPlus,
  ChartNoAxesCombined,
  ArrowUpRight,
  X,
  ArrowRight,
  Mail,
  type LucideIcon,
} from 'lucide-react'
import { digits, type Brand, type EventName } from './types'

export const featureIcons: LucideIcon[] = [
  Users,
  CalendarCheck2,
  Wallet,
  Bell,
  UserRoundPlus,
  ChartNoAxesCombined,
]
export const moduleNames = ['Students', 'Attendance', 'Fees', 'Reminders', 'Admissions', 'Reports']
export const noMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isoLocal = (date: Date) =>
  new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
export function track(event: EventName) {
  void fetch('/api/count', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Website': '1' },
    body: JSON.stringify({ event }),
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {})
}
export class ApiError extends Error {
  constructor(
    message: string,
    public code: number,
    public fields?: Record<string, string>,
  ) {
    super(message)
  }
}
export async function request<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const r = await fetch(path, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'X-Website': '1', ...(data !== undefined ? { 'Content-Type': 'application/json' } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data),
  })
  const body = await r.json().catch(() => null)
  if (!r.ok || !body)
    throw new ApiError(
      body?.message || 'Unable to reach the server. Check your connection and try again.',
      r.status,
      body?.fields,
    )
  return body
}
export const errorText = (e: unknown) =>
  e instanceof ApiError ? e.message : 'There was a connection problem. Check your connection and try again.'
export function Wordmark({
  brand,
  link = '/',
  onClick,
}: {
  brand: Brand
  link?: string
  onClick?: () => void
}) {
  return (
    <a href={link} className="wordmark" aria-label={`${brand.name} home`} onClick={onClick}>
      <img src={brand.logo || '/mark.svg'} width="40" height="40" alt="" />
      <span className={brand.name.length > 14 ? 'long-brand' : ''}>{brand.name}</span>
    </a>
  )
}
export function WhatsAppIcon({ size = 19 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M12.04 1C6.03 1 1.1 5.9 1.1 11.92c0 1.94.51 3.81 1.46 5.47L1 23l5.75-1.5a11.02 11.02 0 0 0 5.27 1.34c6.04 0 10.96-4.91 10.96-10.92C22.98 5.9 18.06 1 12.04 1Zm0 1.87c5.01 0 9.06 4.04 9.06 9.05 0 5-4.05 9.05-9.08 9.05a9.03 9.03 0 0 1-4.63-1.26l-.34-.2-3.37.89.9-3.29-.21-.34a9.08 9.08 0 0 1-1.4-4.85c0-5.01 4.07-9.05 9.07-9.05Z" />
      <path
        d="M9.1 7.1c-.23-.49-.46-.49-.69-.49h-.53c-.21 0-.53.08-.82.4-.3.31-1.11 1.08-1.11 2.66 0 1.57 1.14 3.1 1.3 3.31.15.22 2.2 3.45 5.45 4.71 2.7 1.05 3.26.84 3.85.78.58-.04 1.89-.77 2.16-1.51.26-.74.26-1.4.18-1.53-.07-.13-.28-.21-.6-.37l-2.18-1.04c-.3-.11-.51-.16-.72.16-.21.31-.81 1.02-1 1.24-.19.21-.38.24-.68.08a8.74 8.74 0 0 1-2.56-1.58 9.58 9.58 0 0 1-1.76-2.2c-.19-.32-.02-.49.14-.64.14-.14.31-.36.48-.54.16-.19.21-.32.31-.53.11-.21.06-.4-.02-.56L9.1 7.1Z"
        transform="translate(1.3 1.1) scale(.89)"
      />
    </svg>
  )
}
export function ContactLinks({ brand, compact = false }: { brand: Brand; compact?: boolean }) {
  if (!brand.email && !brand.whatsapp) return null
  return (
    <div className={`contact-links${compact ? ' compact' : ''}`}>
      {brand.email && (
        <a href={`mailto:${brand.email}`} onClick={() => track('email')}>
          <Mail size={18} aria-hidden="true" />
          {brand.email}
        </a>
      )}
      {brand.whatsapp && (
        <a
          href={`https://wa.me/${digits(brand.whatsapp)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('whatsapp')}
          aria-label={'Contact us on WhatsApp at ' + brand.whatsapp}
        >
          <WhatsAppIcon size={19} />
          <span>
            {!compact && 'WhatsApp · '}
            {brand.whatsapp}
          </span>
          <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  )
}
export function Avatar({ photo, name, size = 34 }: { photo?: string; name: string; size?: number }) {
  return photo ? (
    <img className="avatar" alt="" width={size} height={size} src={`/images/${photo}.webp`} />
  ) : (
    <span
      className="avatar initials"
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.355 }}
    >
      {name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()}
    </span>
  )
}
export function Label({ children }: { children: ReactNode }) {
  return <div className="label">{children}</div>
}
export function Heading({
  label,
  title,
  subtitle,
  align = 'center',
}: {
  label: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
}) {
  return (
    <div className={'section-heading ' + align} data-enter>
      <Label>{label}</Label>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}
export function Dialog({
  title,
  children,
  onClose,
  className = '',
  subtitle,
  label,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  className?: string
  subtitle?: string
  label?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const uid = useId()
  useEffect(() => {
    const node = ref.current!
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    node.showModal()
    return () => {
      node.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      className={'modal ' + className}
      ref={ref}
      aria-labelledby={uid}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="modal-inner">
        <button type="button" className="modal-close icon-btn" aria-label="Close dialog" onClick={onClose}>
          <X size={21} />
        </button>
        {label && <Label>{label}</Label>}
        <h2 id={uid}>{title}</h2>
        {subtitle && <p className="modal-intro">{subtitle}</p>}
        {children}
      </div>
    </dialog>
  )
}
export function ButtonLink({
  children,
  href,
  primary = false,
}: {
  children: ReactNode
  href: string
  primary?: boolean
}) {
  return (
    <a href={href} className={`btn ${primary ? 'btn-blue' : 'btn-light'}`} data-magnet>
      {children}
      <ArrowRight size={18} />
    </a>
  )
}
export const delay = (n: number) => ({ '--entry-delay': `${n * 65}ms` }) as CSSProperties
