export const socialNames = ['Instagram', 'LinkedIn', 'Facebook', 'YouTube', 'X'] as const
export const planIds = ['basic', 'professional', 'growth'] as const
export const modules = ['students', 'attendance', 'fees', 'reminders', 'admissions', 'reports'] as const
export const leadStatuses = ['New', 'Contacted', 'Demo scheduled', 'Demo completed', 'Won', 'Closed'] as const
export const enquiryKinds = ['Demo', 'Pricing', 'Contact', 'Support'] as const
export const policyPaths = {
  privacy: '/privacy-policy',
  terms: '/terms-and-conditions',
  refund: '/refund-and-cancellation',
  cookies: '/cookie-policy',
} as const
export const policyTitles = {
  privacy: 'Privacy Policy',
  terms: 'Terms and Conditions',
  refund: 'Refund and Cancellation Policy',
  cookies: 'Cookie Policy',
} as const
export const events = ['pageView', 'tour', 'pricing', 'openForm', 'whatsapp', 'email'] as const
export type EventName = (typeof events)[number]
export type PolicyId = keyof typeof policyPaths
export type ModuleId = (typeof modules)[number]
export type PlanId = (typeof planIds)[number]
export type Kind = (typeof enquiryKinds)[number]
export type Status = (typeof leadStatuses)[number]
export type Policy = { text: string; reviewed: boolean; date: string }
export type FAQ = { question: string; answer: string }
export type Item = { title: string; detail: string }
export type Plan = {
  id: PlanId
  title: string
  description: string
  price: string
  billing: string
  setup: string
  features: string[]
  terms: string
  recommended: boolean
}
export type Brand = {
  name: string
  legalName: string
  domain: string
  email: string
  whatsapp: string
  logo: string
  socials: Record<(typeof socialNames)[number], string>
  seoTitle: string
  seoDescription: string
}
export type Copy = {
  eyebrow: string
  headline: string
  accent: string
  intro: string
  problem: string
  solution: string
  featureHeading: string
  demoHeading: string
  stepsHeading: string
  priceHeading: string
  pricingNote: string
  benefitsHeading: string
  aboutHeading: string
  aboutBody: string
  faqHeading: string
  closingHeading: string
  closingBody: string
  contactHeading: string
  contactBody: string
  footer: string
}
export type Settings = {
  brand: Brand
  copy: Copy
  comparisons: Item[]
  features: Item[]
  steps: Item[]
  benefits: string[]
  plans: Plan[]
  faqs: FAQ[]
  policies: Record<PolicyId, Policy>
}
export type Page = { path: string; year: number; settings: Settings }
export type Lead = {
  id: number
  kind: Kind
  name: string
  email: string
  mobile: string
  institute: string
  students: number | null
  packageId: PlanId | 'unsure'
  message: string
  preferred: string
  created: string
  updated: string
  status: Status
  notes: string
  nextAction: string
}
export type LoginState = { authenticated: boolean; setup: boolean; email?: string }
export type Panel = {
  settings: Settings
  version: number
  leads: Lead[]
  traffic: Array<Record<EventName, number> & { day: string }>
}
export const fill = (text: string, brand: Brand) =>
  text.replace(/\{\{(brand|company)\}\}/g, (_, key) =>
    key === 'company' ? brand.legalName || brand.name : brand.name,
  )
export const digits = (text: string) => text.replace(/[^0-9]/g, '')
export const rupees = (v: number) => '₹' + v.toLocaleString('en-IN')
