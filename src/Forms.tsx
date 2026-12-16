import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  LoaderCircle,
  LockKeyhole,
  Plus,
  X,
} from 'lucide-react'
import type { Kind, PlanId, Settings } from './types'
import { ApiError, ContactLinks, Dialog, errorText, isoLocal, Label, request } from './shared'
import { checkLead, emptyLead, isDemo, type LeadInput, type LeadErrors } from './lead'

export type OpenForm = (kind: Kind, packageId?: PlanId) => void
export type ModalState = { kind: Kind; packageId?: PlanId }
function receiptCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  )
}
const buttonText = {
  Demo: 'Request a Free Demo',
  Pricing: 'Request Plan Details',
  Contact: 'Send Message',
  Support: 'Send Support Request',
}
const successCopy = {
  Demo: 'Our team will contact you to arrange your free demo.',
  Pricing: 'Our team will contact you with the package and pricing details.',
  Contact: 'Your message is in our inbox. Our team will get in touch with you.',
  Support: 'Our team has received your support request and will follow up with you.',
}
export function LeadForm({
  settings,
  kind,
  packageId,
  onClose,
}: {
  settings: Settings
  kind: Kind
  packageId?: PlanId
  onClose?: () => void
}) {
  const uid = useId()
  const form = useRef<HTMLFormElement>(null)
  const notice = useRef<HTMLDivElement>(null)
  const [data, setData] = useState<LeadInput>({ ...emptyLead, packageId: packageId || 'unsure' })
  const [errors, setErrors] = useState<LeadErrors>({})
  const [alert, setAlert] = useState('')
  const [state, setState] = useState<'ready' | 'sending' | 'sent'>('ready')
  const [time, setTime] = useState(false)
  const lastReceipt = useRef('')
  const wantsDemo = isDemo(kind)
  useEffect(() => {
    if (state === 'sent') notice.current?.focus()
  }, [state])
  function set(key: keyof LeadInput, value: string) {
    setData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
    setAlert('')
    lastReceipt.current = ''
  }
  function invalid(issues: LeadErrors) {
    setErrors(issues)
    setAlert('Please check the highlighted fields.')
    const first = Object.keys(issues)[0]
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus())
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state !== 'ready') return
    const issues = checkLead(data, kind)
    if (Object.keys(issues).length) {
      invalid(issues)
      return
    }
    const trap = new FormData(e.currentTarget).get('website')
    setState('sending')
    setAlert('')
    setErrors({})
    try {
      lastReceipt.current ||= receiptCode()
      const response = await request<{ saved: boolean }>('/api/inquiries', 'POST', {
        ...data,
        preferred: data.preferred ? new Date(data.preferred).toISOString() : '',
        kind,
        website: trap,
        receipt: lastReceipt.current,
      })
      if (!response.saved) throw new Error('Not saved')
      setState('sent')
    } catch (err) {
      setState('ready')
      if (err instanceof ApiError && err.fields && Object.keys(err.fields).some((f) => f in emptyLead))
        invalid(err.fields)
      else setAlert(errorText(err))
    }
  }
  function input(key: keyof LeadInput) {
    return {
      id: uid + key,
      name: key,
      value: data[key],
      onChange: (e: { target: { value: string } }) => set(key, e.target.value),
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? uid + key + '-e' : undefined,
    }
  }
  function field(key: keyof LeadInput, label: string, node: ReactNode, optional = false, wide = false) {
    return (
      <div className={'field' + (wide ? ' wide' : '')}>
        <label htmlFor={uid + key}>
          {label}
          {optional && <span> (optional)</span>}
        </label>
        {node}
        {errors[key] && (
          <p className="field-error" id={uid + key + '-e'}>
            {errors[key]}
          </p>
        )}
      </div>
    )
  }
  if (state === 'sent')
    return (
      <div className="delivered" tabIndex={-1} ref={notice} role="status">
        <span className="success-check">
          <Check size={28} strokeWidth={2.4} />
        </span>
        <h3>{wantsDemo ? 'Request received.' : 'Message received.'}</h3>
        <p>
          Thank you, {data.name.trim().split(/\s+/)[0]}. {successCopy[kind]}
          {data.preferred ? ' Your suggested time is not confirmed yet.' : ''}
        </p>
        {onClose ? (
          <button className="btn btn-blue btn-sm" onClick={onClose}>
            Done
          </button>
        ) : (
          <button
            className="btn btn-light btn-sm"
            onClick={() => {
              setData(emptyLead)
              setState('ready')
              setTime(false)
              lastReceipt.current = ''
            }}
          >
            Send another request
          </button>
        )}
      </div>
    )
  return (
    <form className="enquiry-form" onSubmit={submit} ref={form} noValidate>
      <div className="sr-only" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" autoComplete="off" tabIndex={-1} />
        </label>
      </div>
      <fieldset disabled={state === 'sending'} className="form-grid">
        {field(
          'name',
          'Full name',
          <input {...input('name')} autoComplete="name" placeholder="Your name" maxLength={100} required />,
        )}
        {field(
          'mobile',
          'Mobile number',
          <input
            {...input('mobile')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 00000 00000"
            maxLength={26}
            required={wantsDemo}
          />,
          !wantsDemo,
        )}
        {field(
          'email',
          'Email address',
          <input
            {...input('email')}
            type="email"
            autoComplete="email"
            placeholder="you@institute.com"
            maxLength={254}
            required
          />,
        )}
        {field(
          'institute',
          'Institute name',
          <input
            {...input('institute')}
            autoComplete="organization"
            placeholder="Name or Independent tutor"
            maxLength={150}
            required={wantsDemo}
          />,
          !wantsDemo,
        )}
        {wantsDemo && (
          <>
            {field(
              'students',
              'Number of students',
              <input
                {...input('students')}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={7}
                placeholder="e.g. 60"
                required
              />,
            )}
            {field(
              'packageId',
              'Interested package',
              <div className="select-box">
                <select {...input('packageId')} required>
                  <option value="unsure">Not sure yet</option>
                  {settings.plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                <ChevronDown size={17} />
              </div>,
            )}
          </>
        )}
        {field(
          'message',
          'Message',
          <textarea
            {...input('message')}
            required={!wantsDemo}
            placeholder={
              kind === 'Pricing'
                ? 'What would you like to know about our plans?'
                : wantsDemo
                  ? 'What would you like to see in the demo?'
                  : 'How can we help? Please leave out student data and passwords.'
            }
            rows={wantsDemo ? 3 : 4}
            maxLength={2000}
          />,
          wantsDemo,
          true,
        )}
        {wantsDemo && (
          <div className="wide time-option">
            {!time ? (
              <button type="button" className="suggest" aria-expanded="false" onClick={() => setTime(true)}>
                <CalendarClock size={16} />
                Suggest a demo time <span>(optional)</span>
                <Plus size={16} />
              </button>
            ) : (
              <>
                {field(
                  'preferred',
                  'Preferred demo time · your local time',
                  <input type="datetime-local" min={isoLocal(new Date())} {...input('preferred')} />,
                  true,
                )}
                <button
                  type="button"
                  className="remove-time icon-btn"
                  aria-label="Remove preferred time"
                  onClick={() => {
                    setTime(false)
                    set('preferred', '')
                  }}
                >
                  <X size={17} />
                </button>
                <p>We’ll contact you to confirm a time.</p>
              </>
            )}
          </div>
        )}
      </fieldset>
      {alert && (
        <p role="alert" className="form-error">
          {alert}
        </p>
      )}
      <button className="btn btn-blue send-button" type="submit" disabled={state !== 'ready'}>
        {state === 'sending' ? (
          <>
            Sending…
            <LoaderCircle className="spin" size={18} />
          </>
        ) : (
          <>
            {buttonText[kind]}
            <ArrowRight size={19} />
          </>
        )}
      </button>
      <p className="form-notice">
        <LockKeyhole size={13} />
        <span>
          We’ll use your details to respond to this request.{' '}
          <a href="/privacy-policy" target="_blank" rel="noopener">
            Privacy Policy
          </a>
        </span>
      </p>
    </form>
  )
}
export function FormDialog({
  settings,
  modal,
  onClose,
}: {
  settings: Settings
  modal: ModalState
  onClose: () => void
}) {
  const title = {
    Demo: 'Book a free demo.',
    Pricing: 'Request plan details.',
    Contact: 'Contact our team.',
    Support: 'Ask for support.',
  }[modal.kind]
  const intro = isDemo(modal.kind)
    ? 'Share your details and we’ll get in touch to arrange a walkthrough. No payment is needed.'
    : 'Send your question directly to our team.'
  return (
    <Dialog title={title} onClose={onClose} subtitle={intro} className="lead-dialog">
      <LeadForm settings={settings} {...modal} onClose={onClose} />
      {!isDemo(modal.kind) && <ContactLinks brand={settings.brand} compact />}
    </Dialog>
  )
}
export function Contact({
  settings,
  open,
  support = false,
}: {
  settings: Settings
  open: OpenForm
  support?: boolean
}) {
  const { copy, brand } = settings
  return (
    <section className="contact-section" id="contact" aria-label={support ? 'Contact support' : 'Contact us'}>
      <div className="wrap contact-layout">
        <div className="contact-left" data-enter>
          <Label>{support ? 'Get help' : 'Contact us'}</Label>
          <h2>{support ? 'How can we help?' : copy.contactHeading}</h2>
          <p>
            {support
              ? 'Include your institute name and tell us what you need help with. Please don’t include passwords, student records or payment details.'
              : copy.contactBody}
          </p>
          <ContactLinks brand={brand} />
          <div className="contact-extra">
            <p>{support ? 'Considering a plan?' : 'Have a question instead?'}</p>
            <button className="text-link" onClick={() => open(support ? 'Demo' : 'Contact')}>
              {support ? 'Book a Free Demo' : 'Contact our team'} <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <div className="contact-card" data-enter>
          <LeadForm settings={settings} kind={support ? 'Support' : 'Demo'} />
        </div>
      </div>
    </section>
  )
}
