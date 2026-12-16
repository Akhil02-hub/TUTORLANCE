import { z } from 'zod'
import { digits, enquiryKinds, leadStatuses, planIds, socialNames } from '../src/types'
import { emptyLead } from '../src/lead'
const str = (max = 200) => z.string().trim().min(1, 'Please fill in this field.').max(max)
const opt = (max = 200) => z.string().trim().max(max)
export const email = z.email('Enter a valid email address.').max(254).toLowerCase()
const web = opt(520).refine((value) => {
  if (!value) return true
  try {
    const u = new URL(value)
    return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.')
  } catch {
    return false
  }
}, 'Use a complete https:// address.')
const brand = z.object({
  name: str(38),
  legalName: opt(140),
  domain: web.refine(
    (v) => !v || (URL.canParse(v) && new URL(v).origin === v.replace(/\/$/, '')),
    'Enter an HTTPS domain without a path.',
  ),
  email: z.union([z.literal(''), email]),
  whatsapp: opt(30).refine(
    (x) => !x || (/^\+?[0-9() .-]+$/.test(x) && /^[1-9]\d{7,14}$/.test(digits(x))),
    'Include country code and 8–15 digits.',
  ),
  logo: z.string().regex(/^(?:\/brand\/[a-z0-9]{24}\.webp)?$/),
  socials: z.record(z.enum(socialNames), web),
  seoTitle: str(110),
  seoDescription: str(320),
})
const item = z.object({ title: str(160), detail: str(400) })
const policy = z.object({ text: str(50000), reviewed: z.boolean(), date: opt(32) })
const plan = z
  .object({
    id: z.enum(planIds),
    title: str(48),
    description: str(165),
    price: opt(50),
    billing: opt(120),
    setup: opt(120),
    features: z.array(str(180)).max(28),
    terms: opt(1500),
    recommended: z.boolean(),
  })
  .superRefine((p, ctx) => {
    if (p.price && (!p.billing || !p.setup || !p.features.length || !p.terms))
      ctx.addIssue({
        code: 'custom',
        path: ['price'],
        message: 'For a published price, fill in the billing period, setup cost, inclusions and conditions.',
      })
    if (p.recommended && !p.features.length)
      ctx.addIssue({
        code: 'custom',
        path: ['recommended'],
        message: 'Add confirmed inclusions before recommending a plan.',
      })
  })
export const settingsSchema = z.object({
  brand,
  copy: z.object({
    eyebrow: str(80),
    headline: str(100),
    accent: str(72),
    intro: str(350),
    problem: str(),
    solution: str(),
    featureHeading: str(),
    demoHeading: str(),
    stepsHeading: str(),
    priceHeading: str(),
    pricingNote: opt(600),
    benefitsHeading: str(),
    aboutHeading: str(),
    aboutBody: str(4000),
    faqHeading: str(),
    closingHeading: str(),
    closingBody: str(350),
    contactHeading: str(125),
    contactBody: str(560),
    footer: str(350),
  }),
  comparisons: z.array(item).length(6),
  features: z.array(item).length(6),
  steps: z.array(item).length(3),
  benefits: z.array(str(160)).length(6),
  plans: z
    .array(plan)
    .length(3)
    .refine(
      (ps) => ps.every((p, i) => p.id === planIds[i]) && ps.filter((p) => p.recommended).length <= 1,
      'Keep the original three packages and choose at most one recommendation.',
    ),
  faqs: z
    .array(z.object({ question: str(260), answer: str(2000) }))
    .min(1)
    .max(60),
  policies: z.object({ privacy: policy, terms: policy, refund: policy, cookies: policy }),
})
export const publishSchema = z.object({ settings: settingsSchema, version: z.int().positive() })
export const inquirySchema = z.object({
  ...(Object.fromEntries(Object.keys(emptyLead).map((k) => [k, opt(2200)])) as Record<
    keyof typeof emptyLead,
    ReturnType<typeof opt>
  >),
  kind: z.enum(enquiryKinds),
  website: z.literal(''),
  receipt: z.string().regex(/^[\w-]{20,80}$/),
})
export const updateSchema = z.object({
  status: z.enum(leadStatuses),
  notes: opt(8000),
  nextAction: z.union([z.literal(''), z.iso.datetime()]),
  updated: z.iso.datetime(),
})
const password = z.string().min(12, 'Use at least 12 characters for your password.').max(160)
export const loginSchema = z.object({ email, password: z.string().min(1).max(160) })
export const ownerSchema = z.object({ email, password, code: z.string().trim().min(1).max(160) })
export const changeSchema = z.object({
  email,
  currentPassword: z.string().max(160),
  password: z.union([z.literal(''), password]),
})
export function fieldErrors(err: z.ZodError) {
  return Object.fromEntries(err.issues.map((i) => [i.path.join('.'), i.message]))
}
