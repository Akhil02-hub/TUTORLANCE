import { digits, planIds, type Kind } from './types'

export type LeadInput = {
  name: string
  mobile: string
  email: string
  institute: string
  students: string
  packageId: string
  message: string
  preferred: string
}
export type LeadErrors = Partial<Record<keyof LeadInput, string>>
export const emptyLead: LeadInput = {
  name: '',
  mobile: '',
  email: '',
  institute: '',
  students: '',
  packageId: 'unsure',
  message: '',
  preferred: '',
}
export const isDemo = (kind: Kind) => kind === 'Demo' || kind === 'Pricing'
export const emailValid = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(v)
export function checkLead(data: LeadInput, kind: Kind): LeadErrors {
  const errors: LeadErrors = {}
  const required = isDemo(kind)
  if (
    data.name.trim().length < 2 ||
    data.name.length > 100 ||
    !/\p{L}/u.test(data.name) ||
    /[<>]/.test(data.name)
  )
    errors.name = 'Enter your name (2–100 characters).'
  const tel = digits(data.mobile)
  if (
    (required || data.mobile) &&
    (!/^\+?[0-9 ().-]{7,26}$/.test(data.mobile.trim()) ||
      tel.length < 8 ||
      tel.length > 15 ||
      /^(\d)\1+$/.test(tel))
  )
    errors.mobile = 'Enter a valid mobile number with 8–15 digits.'
  if (!emailValid(data.email.trim())) errors.email = 'Enter a valid email address.'
  if (
    (required || data.institute) &&
    (data.institute.trim().length < 2 || data.institute.length > 150 || /[<>]/.test(data.institute))
  )
    errors.institute = 'Enter your institute name or “Independent tutor”.'
  if ((required || data.students) && (!/^\d{1,7}$/.test(data.students) || Number(data.students) < 1))
    errors.students = 'Enter a whole number of students (at least 1).'
  if (![...planIds, 'unsure'].includes(data.packageId))
    errors.packageId = 'Choose a package or select “Not sure yet”.'
  if (data.message.trim().length < 5 && !required)
    errors.message = 'Add a little more detail (at least 5 characters).'
  if (data.message.length > 2000) errors.message = 'Keep the message under 2,000 characters.'
  if (data.preferred) {
    const t = Date.parse(data.preferred)
    if (!Number.isFinite(t) || t < Date.now() || t > Date.now() + 366 * 864e5)
      errors.preferred = 'Choose a future time in the next year.'
  }
  return errors
}
