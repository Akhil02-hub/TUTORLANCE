import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Eye, Info, Plus, Save, Trash2, Upload } from 'lucide-react'
import { ApiError, errorText, request } from '../shared'
import { PolicyText } from '../Website'
import {
  type Brand,
  type Copy,
  type Settings,
  type PolicyId,
  fill,
  policyPaths,
  policyTitles,
  socialNames,
} from '../types'
import {
  Accordion,
  Box,
  Busy,
  Field,
  PanelIntro,
  Pills,
  type Editors,
  type EditorView,
  type Toast,
  type Update,
} from './controls'

const sections = {
  brand: ['Brand & contact', 'Update the public identity, contact options and search details.'],
  pricing: ['Plans & pricing', 'Manage the three packages and their public prices.'],
  content: ['Page content', 'Edit section headings, product descriptions and company information.'],
  questions: ['FAQs', 'Answer common questions and keep support and subscription details current.'],
  policies: ['Legal pages', 'Review each draft with a qualified adviser before marking it as reviewed.'],
} as const
function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-note">
      <Info size={17} />
      <div>{children}</div>
    </div>
  )
}
function BrandEditor({ value, update }: Editors) {
  const brand = value.brand
  const input = useRef<HTMLInputElement>(null)
  const [upload, setUpload] = useState('')
  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 1024 * 1024) {
      setUpload('Select a file up to 1 MB.')
      return
    }
    setUpload('Uploading…')
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      const res = await request<{ url: string }>('/api/owner/logo', 'POST', { image: data })
      update((s) => (s.brand.logo = res.url))
      setUpload('')
    } catch (err) {
      setUpload(errorText(err))
    }
  }
  function field(
    k: Exclude<keyof Brand, 'logo' | 'socials'>,
    label: string,
    max: number,
    placeholder = '',
    help = '',
    area = false,
  ) {
    return (
      <Field
        key={k}
        label={label}
        value={brand[k]}
        maxLength={max}
        placeholder={placeholder}
        help={help}
        area={area}
        onValue={(v) => update((s) => (s.brand[k] = v))}
        autoComplete="off"
      />
    )
  }
  return (
    <>
      <Box
        title="Business identity"
        detail="This name and symbol appear on the website, product preview and owner area."
      >
        <div className="logo-chooser">
          <div className="logo-sample">
            <img src={brand.logo || '/mark.svg'} alt="Current brand symbol" width="42" height="42" />
          </div>
          <div>
            <div className="panel-actions">
              <button
                type="button"
                className="btn btn-light btn-sm"
                disabled={upload === 'Uploading…'}
                onClick={() => input.current?.click()}
              >
                <Upload size={15} />
                Change symbol
              </button>
              {brand.logo && (
                <button className="plain" onClick={() => update((s) => (s.brand.logo = ''))}>
                  Restore original
                </button>
              )}
            </div>
            <input
              type="file"
              ref={input}
              hidden
              aria-label="Brand symbol"
              accept="image/png,image/webp,image/jpeg"
              onChange={pick}
            />
            <span className="panel-hint" role="status">
              {upload || 'Square PNG, JPEG or WebP, up to 1 MB. Use a symbol without text.'}
            </span>
          </div>
        </div>
        <div className="admin-fields cols-2">
          {field('name', 'Brand name', 38)}
          {field(
            'legalName',
            'Legal business name',
            140,
            'Registered name',
            'Used in the footer and policy text. Defaults to the brand name.',
          )}
        </div>
      </Box>
      <Box
        title="Public contact details"
        detail="Leave an entry blank to hide it. Enquiry and support forms always go to your inbox here."
      >
        <div className="admin-fields cols-2">
          {field(
            'email',
            'Official email',
            254,
            'Business email',
            'Separate from your private sign-in address.',
          )}
          {field(
            'whatsapp',
            'WhatsApp number',
            30,
            'Include country code',
            'Enter the business number, including country code, e.g. +91 followed by your number.',
          )}
        </div>
        {brand.whatsapp && (
          <a
            className="plain test-contact"
            href={'https://wa.me/' + brand.whatsapp.replace(/\D/g, '')}
            target="_blank"
            rel="noopener noreferrer"
          >
            Test WhatsApp link <ArrowUpRight size={14} />
          </a>
        )}
      </Box>
      <Box title="Social links" detail="Use the complete HTTPS URL for each public profile.">
        <div className="admin-fields cols-2">
          {socialNames.map((n) => (
            <Field
              label={n}
              key={n}
              value={brand.socials[n]}
              placeholder="https://"
              maxLength={520}
              onValue={(v) => update((s) => (s.brand.socials[n] = v))}
            />
          ))}
        </div>
      </Box>
      <Box
        title="Search & sharing"
        detail="Use {{brand}} in page titles and descriptions to insert your brand name automatically."
      >
        <div className="admin-fields">
          {field(
            'domain',
            'Public domain',
            520,
            'https://',
            'Set once deployed. This is used in shared links, canonicals and the sitemap, not to configure hosting.',
          )}
          {field('seoTitle', 'Homepage SEO title', 110)}
          {field('seoDescription', 'Page description', 320, '', '', true)}
        </div>
        <div className="search-preview">
          <span>{brand.domain || 'Your website'}</span>
          <strong>{fill(brand.seoTitle, brand)}</strong>
          <p>{fill(brand.seoDescription, brand)}</p>
        </div>
      </Box>
    </>
  )
}
function PricingEditor({ value, update }: Editors) {
  const [index, choose] = useState(0)
  const plan = value.plans[index]
  const uid = useId()
  const field = (
    key: 'title' | 'description' | 'price' | 'billing' | 'setup' | 'terms',
    label: string,
    placeholder: string,
    max: number,
    help = '',
    area = false,
  ) => (
    <Field
      label={label}
      maxLength={max}
      value={plan[key]}
      placeholder={placeholder}
      help={help}
      area={area}
      onValue={(x) => update((s) => (s.plans[index][key] = x))}
    />
  )
  return (
    <>
      <Box
        title="Packages"
        detail="A blank price shows “Price on request”. Only list features and terms you offer."
      >
        <Pills
          label="Choose package to edit"
          options={value.plans.map((p, i) => p.title || 'Plan ' + (i + 1))}
          index={index}
          choose={choose}
        />
        <div className="admin-fields" key={plan.id}>
          <div className="admin-fields cols-2">
            {field('title', 'Package name', '', 48, '“Package” is added automatically.')}
            {field('description', 'Short introduction', 'Who is this for?', 165)}
          </div>
          <div className="admin-fields cols-2">
            {field(
              'price',
              'Price (include currency)',
              'Enter actual price',
              50,
              'Leave blank to take enquiries.',
            )}
            {field('billing', 'Billing frequency', 'How often is the customer billed?', 120)}
            {field('setup', 'Setup fee', 'Cost or “None” if confirmed', 120)}
          </div>
          <Field
            label="Included features"
            value={plan.features.join('\n')}
            onValue={(v) => update((s) => (s.plans[index].features = v.split('\n')))}
            area
            rows={6}
            placeholder="One confirmed feature per line"
            help="Use up to 28 lines. When empty, the website lists questions to ask rather than promising features."
          />
          {field(
            'terms',
            'Charges & conditions',
            'Include any taxes, limits and subscription conditions.',
            1500,
            'To publish a price, include billing, setup, features and all relevant charges or conditions.',
            true,
          )}
          <label className="admin-check" htmlFor={uid}>
            <input
              type="checkbox"
              id={uid}
              checked={plan.recommended}
              onChange={(e) => {
                const checked = e.target.checked
                update((s) => s.plans.forEach((p, i) => (p.recommended = checked && index === i)))
              }}
            />
            <span>
              Recommend this plan
              <small>
                Only if it is genuinely the best fit for most customers. This replaces any existing
                recommendation.
              </small>
            </span>
          </label>
        </div>
      </Box>
      <Box title="Pricing introduction">
        <div className="admin-fields">
          <Field
            label="Section heading"
            value={value.copy.priceHeading}
            maxLength={200}
            onValue={(v) => update((s) => (s.copy.priceHeading = v))}
          />
          <Field
            label="Pricing note"
            value={value.copy.pricingNote}
            onValue={(v) => update((s) => (s.copy.pricingNote = v))}
            area
            maxLength={600}
            help="Adapt or remove this note once your prices are published."
          />
        </div>
      </Box>
      <Note>
        Plan buttons preselect the visitor’s package on a free demo request. The marketing site does not take
        payments.
      </Note>
    </>
  )
}
function ContentEditor({ value, update }: Editors) {
  function copy(k: keyof Copy, label: string, max = 200, rows = 0, help = '') {
    return (
      <Field
        label={label}
        value={value.copy[k]}
        maxLength={max}
        area={!!rows}
        rows={rows || 3}
        help={help}
        onValue={(v) => update((s) => (s.copy[k] = v))}
      />
    )
  }
  function pairs(key: 'features' | 'steps' | 'comparisons', left: string, right: string) {
    return value[key].map((f, i) => (
      <div key={i} className="admin-fields cols-2 item-fields">
        <Field
          label={`${i + 1}. ${left}`}
          maxLength={160}
          value={f.title}
          onValue={(v) => update((s) => (s[key][i].title = v))}
        />
        <Field
          label={right}
          maxLength={400}
          area={key !== 'comparisons'}
          value={f.detail}
          onValue={(v) => update((s) => (s[key][i].detail = v))}
        />
      </div>
    ))
  }
  return (
    <>
      <Accordion title="Hero" defaultOpen>
        {copy('eyebrow', 'Product category', 80)}
        {copy('headline', 'Headline', 100)}
        {copy('accent', 'Highlighted line', 72)}
        {copy('intro', 'Supporting copy', 350, 3)}
      </Accordion>
      <Accordion title="Challenge & solution">
        {copy('problem', 'Challenge heading')}
        {copy('solution', 'Solution heading')}
        {pairs('comparisons', 'Problem', 'Solution')}
      </Accordion>
      <Accordion title="Features & tour">
        {copy('featureHeading', 'Features heading')}
        {copy('demoHeading', 'Interactive tour heading')}
        <Note>
          The feature examples and tour match these six modules. Keep each entry in its existing category and
          describe only supported functions.
        </Note>
        {pairs('features', 'Feature', 'Benefit')}
      </Accordion>
      <Accordion title="How it works">
        {copy('stepsHeading', 'Section heading')}
        {pairs('steps', 'Step', 'Explanation')}
      </Accordion>
      <Accordion title="Why choose us">
        {copy('benefitsHeading', 'Section heading')}
        <div className="admin-fields cols-2">
          {value.benefits.map((b, i) => (
            <Field
              label={'Benefit ' + (i + 1)}
              key={i}
              value={b}
              onValue={(v) => update((s) => (s.benefits[i] = v))}
              maxLength={160}
            />
          ))}
        </div>
      </Accordion>
      <Accordion title="About the company">
        {copy('aboutHeading', 'Heading')}
        {copy(
          'aboutBody',
          'Company story',
          4000,
          9,
          'Separate paragraphs with a new line. Use {{brand}} for your current name.',
        )}
      </Accordion>
      <Accordion title="Contact, closing & footer">
        {copy('contactHeading', 'Contact heading', 125)}
        {copy('contactBody', 'Contact introduction', 560, 3)}
        {copy('closingHeading', 'Closing heading')}
        {copy('closingBody', 'Supporting text', 350)}
        {copy('footer', 'Footer description', 350, 3)}
      </Accordion>
    </>
  )
}
function QuestionEditor({ value, update }: Editors) {
  const rows = value.faqs
  function move(i: number, j: number) {
    update((s) => {
      const item = s.faqs.splice(i, 1)[0]
      s.faqs.splice(j, 0, item)
    })
  }
  return (
    <>
      <Box>
        <Field
          label="Section heading"
          maxLength={200}
          value={value.copy.faqHeading}
          onValue={(v) => update((s) => (s.copy.faqHeading = v))}
          help="These questions appear on both the homepage and support page. Use {{brand}} to insert your brand name."
        />
      </Box>
      {rows.map((faq, i) => (
        <Box
          key={i}
          title={`Question ${i + 1}`}
          extra={
            <div className="compact-actions">
              <button
                disabled={i === 0}
                aria-label={`Move question ${i + 1} up`}
                onClick={() => move(i, i - 1)}
                className="icon-btn"
              >
                <ArrowUp size={16} />
              </button>
              <button
                disabled={i === rows.length - 1}
                aria-label={`Move question ${i + 1} down`}
                onClick={() => move(i, i + 1)}
                className="icon-btn"
              >
                <ArrowDown size={16} />
              </button>
              <button
                disabled={rows.length <= 1}
                aria-label={`Remove question ${i + 1}`}
                className="icon-btn danger"
                onClick={() => {
                  if (window.confirm('Remove this question from your draft?'))
                    update((s) => s.faqs.splice(i, 1))
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          }
        >
          <div className="admin-fields">
            <Field
              label="Question"
              maxLength={260}
              value={faq.question}
              onValue={(v) => update((s) => (s.faqs[i].question = v))}
            />
            <Field
              label="Answer"
              area
              rows={3}
              maxLength={2000}
              value={faq.answer}
              onValue={(v) => update((s) => (s.faqs[i].answer = v))}
            />
          </div>
        </Box>
      ))}
      {rows.length < 60 && (
        <button
          className="btn btn-light btn-sm add-faq"
          onClick={() => {
            update((s) => s.faqs.push({ question: '', answer: '' }))
            requestAnimationFrame(() =>
              document.querySelectorAll<HTMLInputElement>('.editing input')[rows.length + 1]?.focus(),
            )
          }}
        >
          <Plus />
          Add question
        </button>
      )}
    </>
  )
}
function PolicyEditor({ value, update }: Editors) {
  const ids = Object.keys(policyPaths) as PolicyId[]
  const [index, choose] = useState(0)
  const [preview, setPreview] = useState(false)
  const key = ids[index]
  const policy = value.policies[key]
  return (
    <>
      <Box
        title="Policy library"
        detail="Draft pages are labelled publicly and excluded from search indexing. Confirm your actual business policies before launch."
      >
        <Pills
          label="Choose legal document"
          options={['Privacy', 'Terms', 'Refunds & cancellation', 'Cookies']}
          index={index}
          choose={choose}
        />
        <div className="admin-fields">
          <div className="editor-row">
            <h3>{policyTitles[key]}</h3>
            <a className="plain" href={policyPaths[key]} target="_blank" rel="noopener noreferrer">
              Open live page <ArrowUpRight size={15} />
            </a>
          </div>
          <Note>
            Use <b>## </b>before headings and a new line for each paragraph. <b>{'{{brand}}'}</b> inserts your
            brand and <b>{'{{company}}'}</b> your legal name. Changing the text resets the review status.
          </Note>
          <div className="compact-actions">
            <button
              aria-pressed={!preview}
              type="button"
              className="btn btn-sm btn-light"
              onClick={() => setPreview(false)}
            >
              Edit
            </button>
            <button
              aria-pressed={preview}
              type="button"
              className="btn btn-sm btn-light"
              onClick={() => setPreview(true)}
            >
              <Eye />
              Preview
            </button>
          </div>
          {preview ? (
            <div className="policy-preview">
              <PolicyText text={fill(policy.text, value.brand)} />
            </div>
          ) : (
            <Field
              key={key}
              label="Policy text"
              value={policy.text}
              area
              rows={19}
              maxLength={50000}
              onValue={(v) =>
                update((s) => {
                  s.policies[key].text = v
                  s.policies[key].reviewed = false
                })
              }
            />
          )}
          <label className="admin-check">
            <input
              type="checkbox"
              checked={policy.reviewed}
              onChange={(e) => {
                const v = e.target.checked
                update((s) => (s.policies[key].reviewed = v))
              }}
            />
            <span>
              Reviewed and ready to publish
              <small>
                Check only when the terms have been reviewed and match your business. Publishing removes the
                draft label.
              </small>
            </span>
          </label>
        </div>
      </Box>
      <Box title="Review status">
        {ids.map((id, i) => (
          <button
            key={id}
            className="library-row"
            onClick={() => {
              choose(i)
              window.scrollTo(0, 0)
            }}
          >
            <span>{policyTitles[id]}</span>
            <span className={value.policies[id].reviewed ? 'ready' : ''}>
              {value.policies[id].reviewed ? 'Reviewed' : 'Draft'}
            </span>
          </button>
        ))}
      </Box>
    </>
  )
}
const editors = {
  pricing: PricingEditor,
  brand: BrandEditor,
  content: ContentEditor,
  questions: QuestionEditor,
  policies: PolicyEditor,
}
const cleanPath = (s: string) =>
  s
    .replace(/^settings\./, '')
    .replace(/\.(\d+)\./g, (_, n) => ` ${Number(n) + 1} · `)
    .replaceAll('.', ' · ')
export function EditorScreen({
  view,
  settings,
  version,
  published,
  onDirty,
  toast,
}: {
  view: EditorView
  settings: Settings
  version: number
  published: (s: Settings, v: number) => void
  onDirty: (v: boolean) => void
  toast: Toast
}) {
  const [value, setValue] = useState(settings)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dirty = JSON.stringify(value) !== JSON.stringify(settings)
  useEffect(() => {
    onDirty(dirty)
    return () => onDirty(false)
  }, [dirty, onDirty])
  const update: Update = (action) => {
    setValue((prev) => {
      const next = structuredClone(prev)
      action(next)
      return next
    })
    setError('')
  }
  const Component = editors[view]
  async function publish() {
    if (!dirty || busy) return
    setBusy(true)
    setError('')
    const clean = structuredClone(value)
    clean.plans.forEach((p) => {
      p.features = p.features.filter((x) => x.trim())
    })
    try {
      const res = await request<{ version: number; settings: Settings }>('/api/owner/settings', 'PUT', {
        settings: clean,
        version,
      })
      setValue(res.settings)
      published(res.settings, res.version)
      toast('Your changes are live on the website.')
    } catch (err) {
      setError(
        errorText(err) +
          (err instanceof ApiError && err.fields
            ? ' ' +
              Object.entries(err.fields)
                .slice(0, 4)
                .map(([path, msg]) => `${cleanPath(path)}: ${msg}`)
                .join(' · ')
            : ''),
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="editing">
      <PanelIntro title={sections[view][0]}>{sections[view][1]}</PanelIntro>
      <div className="publish-rail">
        <div className="publish-body">
          <span className={dirty ? 'unsaved' : ''}>
            {dirty ? (
              <>
                <i />
                Unpublished changes
              </>
            ) : (
              <>
                <Check size={16} />
                All changes saved
              </>
            )}
          </span>
          <div className="panel-actions">
            {dirty && (
              <button
                className="plain"
                type="button"
                disabled={busy}
                onClick={() => {
                  if (window.confirm('Discard all changes on this page?')) {
                    setValue(settings)
                    setError('')
                  }
                }}
              >
                Discard
              </button>
            )}
            <button className="btn btn-blue btn-sm" disabled={!dirty || busy} type="button" onClick={publish}>
              {busy ? <Busy /> : <Save />}
              {busy ? 'Publishing…' : 'Save & publish'}
            </button>
          </div>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="editor-stack" inert={busy}>
        <Component value={value} update={update} />
      </div>
    </div>
  )
}
