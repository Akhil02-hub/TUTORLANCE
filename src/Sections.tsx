import { useState, useId, useRef, useEffect, type CSSProperties } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  FileSpreadsheet,
  Files,
  Inbox,
  Layers3,
  LayoutDashboard,
  ListChecks,
  MessageCircleMore,
  MessagesSquare,
  NotebookPen,
  PanelsTopLeft,
  Plus,
  ReceiptText,
  SlidersHorizontal,
  Timer,
  UserRoundCheck,
  UserRoundPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { type Settings, type Brand, type ModuleId, modules, type Plan, fill } from './types'
import { type OpenForm } from './Forms'
import { Avatar, Label, Heading, delay, featureIcons, track, noMotion } from './shared'
import type { VisitTour } from './FirstScreen'

const looseIcons = [NotebookPen, FileSpreadsheet, MessagesSquare, Files, Inbox, Timer]
export function Compare({ settings }: { settings: Settings }) {
  const [selected, setSelected] = useState(-1)
  const { copy, brand, comparisons } = settings
  return (
    <section className="comparison" aria-label="Manual and digital workflows">
      <div className="wrap">
        <div className="compare-frame" data-enter onMouseLeave={() => setSelected(-1)}>
          {[false, true].map((next) => (
            <div className={next ? 'compare-side after dark' : 'compare-side before'} key={String(next)}>
              <div className="side-heading">
                <div className="compare-eyebrow">
                  {next ? (
                    <img src={brand.logo || '/mark.svg'} width="25" height="25" alt="" />
                  ) : (
                    <Layers3 size={21} />
                  )}
                  {next ? `With ${brand.name}` : 'The everyday challenge'}
                </div>
                <h2>{next ? copy.solution : copy.problem}</h2>
              </div>
              <ul>
                {comparisons.map((item, i) => {
                  const Icon = next ? Check : looseIcons[i]
                  return (
                    <li
                      key={i}
                      className={selected === i ? 'highlight' : ''}
                      onMouseEnter={() => setSelected(i)}
                    >
                      <span>
                        <Icon size={18} />
                      </span>
                      {next ? item.detail : item.title}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
          <div className="cross-over" aria-hidden="true">
            <ArrowRight size={28} />
          </div>
        </div>
      </div>
    </section>
  )
}
function MiniUI({ module }: { module: ModuleId }) {
  let art
  switch (module) {
    case 'students':
      art = (
        <div className="mini-sheet mini-profiles">
          {['Ananya Rao', 'Arjun Nair'].map((name, i) => (
            <div key={name}>
              <Avatar name={name} photo={i ? 'b' : 'a'} size={32} />
              <b>{name}</b>
              <span>Class {i ? 11 : 12}</span>
            </div>
          ))}
        </div>
      )
      break
    case 'attendance':
      art = (
        <div className="mini-sheet mini-checks">
          {'MTWTFSS'.split('').map((s, i) => (
            <b key={i}>{s}</b>
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} className={i === 3 || i === 8 ? 'miss' : i === 6 || i === 13 ? 'rest' : ''}>
              {i === 3 || i === 8 ? <X /> : i === 6 || i === 13 ? '–' : <Check />}
            </i>
          ))}
        </div>
      )
      break
    case 'fees':
      art = (
        <div className="mini-sheet mini-balance">
          <div>
            Fees collected<b>80%</b>
          </div>
          <strong>
            ₹36,000 <span>/ ₹45,000</span>
          </strong>
          <div>
            <i />
          </div>
        </div>
      )
      break
    case 'reminders':
      art = (
        <div className="mini-notifications">
          <div className="mini-sheet mini-msg">
            <span className="mini-bell">
              <Bell size={21} />
            </span>
            <div>
              <b>Fee reminder</b>
              <small>May fees · ₹4,500 due</small>
            </div>
            <span>9:00 AM</span>
          </div>
        </div>
      )
      break
    case 'admissions':
      art = (
        <div className="mini-path">
          <div className="mini-sheet">
            <span>
              <UserRoundPlus size={16} />
            </span>
            New enquiry
          </div>
          <span />
          <div className="mini-sheet">
            <span>
              <MessageCircleMore size={16} />
            </span>
            Follow-up
          </div>
        </div>
      )
      break
    case 'reports':
      art = (
        <div className="mini-sheet mini-report">
          <div className="mini-report-title">
            Attendance <span>May</span>
          </div>
          <div>
            {[43, 65, 50, 73, 46, 60, 85, 68, 60, 80, 66, 92, 77, 90, 97].map((v, i) => (
              <i key={i} style={{ height: v + '%' }} />
            ))}
          </div>
        </div>
      )
      break
  }
  return (
    <div className={`mini-art mini-${module}`} aria-hidden="true">
      <div className="mini-aura" />
      {art}
    </div>
  )
}
export function Features({ settings, visit }: { settings: Settings; visit: VisitTour }) {
  return (
    <section className="features" id="features">
      <div className="wrap">
        <Heading
          label="Platform features"
          title={settings.copy.featureHeading}
          subtitle="Choose a feature to explore it with sample data."
        />
        <div className="feature-grid">
          {settings.features.map((f, i) => {
            const Icon = featureIcons[i]
            return (
              <div data-enter key={i} style={delay(i % 3)}>
                <a
                  className={`feature-card f${i + 1}`}
                  data-tilt
                  href="#software"
                  onClick={() => visit(modules[i])}
                >
                  <div className="feature-label">
                    <span>
                      <Icon size={23} />
                    </span>
                    <span className="feature-num">0{i + 1}</span>
                    <ArrowUpRight size={19} />
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.detail}</p>
                  <MiniUI module={modules[i]} />
                </a>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
const stepIcons = [ListChecks, SlidersHorizontal, LayoutDashboard]
export function Steps({ settings }: { settings: Settings }) {
  const timeline = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (noMotion()) return
    const node = timeline.current!
    let frame = 0
    let visible = false
    function update() {
      frame = 0
      const rect = node.getBoundingClientRect()
      const pos = (window.innerHeight * 0.84 - rect.top) / (rect.height * 0.8 + window.innerHeight * 0.12)
      node.style.setProperty('--progress', String(Math.min(1, Math.max(0, pos))))
    }
    const scroll = () => {
      if (visible && !frame) frame = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      scroll()
    })
    io.observe(node)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
      io.disconnect()
    }
  }, [])
  return (
    <section className="steps" id="how-it-works">
      <div className="wrap">
        <Heading title={settings.copy.stepsHeading} label="How it works" />
        <ol ref={timeline} className="step-timeline">
          {settings.steps.map((step, i) => {
            const Icon = stepIcons[i]
            return (
              <li key={i} data-enter style={delay(i)}>
                <div className="step-symbol">
                  <Icon size={29} />
                </div>
                <div>
                  <span>Step 0{i + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
function PlanShape({ index }: { index: number }) {
  const id = useId()
  return (
    <svg className="plan-icon" width="57" height="58" viewBox="0 0 58 58" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-top'} x2="1" y2="1">
          <stop stopColor="white" />
          <stop offset=".35" stopColor="var(--edge)" />
          <stop offset="1" stopColor="var(--tone)" />
        </linearGradient>
        <linearGradient id={id + '-edge'} x2="1">
          <stop stopColor="var(--tone)" />
          <stop offset=".48" stopColor="var(--edge)" />
          <stop offset=".52" stopColor="var(--tone)" />
          <stop offset="1" stopColor="var(--deep)" />
        </linearGradient>
      </defs>
      {Array.from({ length: index + 1 }, (_, i) => (
        <g key={i} transform={`translate(0 ${index * 4 - i * 9})`}>
          <path fill={`url(#${id}-edge)`} d="M4 24v5a3 3 0 0 0 2 3l19 10q4 2 8 0l19-10a3 3 0 0 0 2-3v-5Z" />
          <path
            fill={`url(#${id}-top)`}
            stroke="var(--edge)"
            strokeWidth=".8"
            d="M6 21.3l19-10q4-2 8 0l19 10q5 2.7 0 5.4l-19 10q-4 2-8 0l-19-10q-5-2.7 0-5.4Z"
          />
          <path stroke="#fff9" fill="none" d="M5 25.1 25 35.7q4 2 8 0L53 25" />
        </g>
      ))}
    </svg>
  )
}
const planActions = ['Get Started', 'Choose This Plan', 'Book a Demo']
const quoteDetails = [
  'Included features and access',
  'Billing period and price',
  'Setup fees and plan conditions',
]
function PricingCard({ plan, index: i, open }: { plan: Plan; index: number; open: OpenForm }) {
  const hasFeatures = plan.features.length > 0
  return (
    <div className="price-cell" data-enter style={delay(i)}>
      <article className={`price-card price-${i} ${plan.recommended ? 'recommended' : ''}`} data-tilt>
        <div className="price-head">
          <PlanShape index={i} />
          {plan.recommended && <span className="recommend-label">Recommended</span>}
        </div>
        <h3>
          {plan.title} <span>Package</span>
        </h3>
        <p>{plan.description}</p>
        <div className="plan-cost">
          <strong className={plan.price ? '' : 'on-request'}>{plan.price || 'Price on request'}</strong>
          {plan.billing && <span>{plan.billing}</span>}
        </div>
        <div className="setup-note">
          {plan.setup ? (
            <>Setup fee: {plan.setup}</>
          ) : plan.billing ? (
            'Ask about setup charges.'
          ) : (
            'Ask about billing and setup fees.'
          )}
        </div>
        <div className="plan-body">
          <h4>{hasFeatures ? 'What’s included' : 'Ask us about'}</h4>
          <ul>
            {(hasFeatures ? plan.features : quoteDetails).map((entry, j) => (
              <li key={j}>
                <Check aria-hidden="true" size={16} />
                {entry}
              </li>
            ))}
          </ul>
          {plan.terms && <p className="plan-terms">{plan.terms}</p>}
        </div>
        <button
          className={'btn ' + (plan.recommended ? 'btn-blue' : 'btn-light')}
          onClick={() => open('Demo', plan.id)}
        >
          {planActions[i]} <ArrowRight size={18} />
        </button>
      </article>
    </div>
  )
}
export function Pricing({ settings, open }: { settings: Settings; open: OpenForm }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          track('pricing')
          io.disconnect()
        }
      },
      { threshold: 0.13 },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <section className="pricing" id="pricing" ref={ref}>
      <div className="wrap">
        <Heading label="Pricing" title={settings.copy.priceHeading} subtitle={settings.copy.pricingNote} />
        <div className="prices">
          {settings.plans.map((plan, i) => (
            <PricingCard key={plan.id} plan={plan} index={i} open={open} />
          ))}
        </div>
        <div className="pricing-contact">
          Not sure which package fits?{' '}
          <button className="text-link" onClick={() => open('Pricing')}>
            Talk to us <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}
const stackIcons = [Users, CalendarDays, Wallet, UserRoundPlus, ChartNoAxesCombined, Bell]
function Orbit({ brand }: { brand: Brand }) {
  const path =
    'M -150 -8 L -16 -76 Q 0 -84 16 -76 L 150 -8 Q 166 0 150 8 L 16 76 Q 0 84 -16 76 L -150 8 Q -166 0 -150 -8Z'
  return (
    <div className="orbit" aria-hidden="true">
      <svg viewBox="0 0 600 480" fill="none">
        <defs>
          <radialGradient id="core-halo" cx=".5" cy=".5" r=".5">
            <stop stopColor="#3d63ff" stopOpacity=".59" />
            <stop offset="1" stopColor="#174bff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="core-top" x2=".8" y2="1">
            <stop stopColor="#4069b4" />
            <stop offset=".38" stopColor="#172850" />
            <stop offset=".75" stopColor="#223576" />
            <stop offset="1" stopColor="#7757fc" />
          </linearGradient>
          <linearGradient id="core-edge" x2="1" y2="0">
            <stop stopColor="#97dfff" />
            <stop offset=".035" stopColor="#346bff" />
            <stop offset=".4" stopColor="#153ee1" />
            <stop offset=".5" stopColor="#adc8ff" />
            <stop offset=".55" stopColor="#3a4bf2" />
            <stop offset=".97" stopColor="#7645ff" />
            <stop offset="1" stopColor="#d499ff" />
          </linearGradient>
          <linearGradient id="core-rim" x2=".9" y2=".5">
            <stop stopColor="#a6e5ff" />
            <stop offset=".38" stopColor="#5280ff" />
            <stop offset=".75" stopColor="#e2e6ff" />
            <stop offset="1" stopColor="#a087ff" />
          </linearGradient>
        </defs>
        <ellipse cx="300" cy="240" rx="291" ry="229" fill="url(#core-halo)" />
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse
            key={i}
            cx="300"
            cy="247"
            rx={221 + i * 14}
            ry={159 + i * 13}
            stroke="#81a6ff"
            strokeOpacity={0.26 - 0.04 * i}
            transform="rotate(-18 300 240)"
            strokeDasharray={i === 2 ? '4 8' : '0'}
          />
        ))}
        <g transform="translate(300 245)">
          {[0, 1, 2].map((i) => (
            <g key={i} className={'pane pane-' + i}>
              <g transform={`translate(0 ${(1 - i) * 62})`} opacity={0.5 + 0.25 * i}>
                <path
                  d="M-158 0V14Q-158 19-150 23L-16 91Q0 99 16 91L150 23Q158 19 158 14V0Z"
                  fill="url(#core-edge)"
                />
                <path d={path} fill="url(#core-top)" stroke="url(#core-rim)" strokeWidth="2" />
                <path
                  d="M-151 11 -16 80Q0 88 16 80L151 11"
                  stroke="#dbeaff"
                  strokeOpacity=".5"
                  strokeWidth="1"
                />
                {i === 2 && (
                  <image
                    href={brand.logo || '/mark.svg'}
                    x="-61"
                    y="-59"
                    width="122"
                    height="122"
                    transform="scale(1.07 .78)"
                  />
                )}
              </g>
            </g>
          ))}
        </g>
      </svg>
      {stackIcons.map((Icon, i) => (
        <div className={'orbit-item orbit-item-' + i} style={{ '--k': i } as CSSProperties} key={i}>
          <Icon />
        </div>
      ))}
    </div>
  )
}
const benefitIcons = [Layers3, Timer, UserRoundCheck, ReceiptText, Inbox, PanelsTopLeft]
export function Benefits({ settings }: { settings: Settings }) {
  return (
    <section className="benefits dark">
      <div className="wrap benefits-content">
        <div data-enter>
          <Label>Why {settings.brand.name}</Label>
          <h2>{settings.copy.benefitsHeading}</h2>
          <ul>
            {settings.benefits.map((b, i) => {
              const Icon = benefitIcons[i]
              return (
                <li key={i}>
                  <span>
                    <Icon size={20} />
                  </span>
                  {b}
                </li>
              )
            })}
          </ul>
        </div>
        <div data-enter className="orbit-wrap">
          <Orbit brand={settings.brand} />
        </div>
      </div>
    </section>
  )
}
export function About({ settings }: { settings: Settings }) {
  return (
    <section className="about" id="about">
      <div className="wrap about-content">
        <div className="about-photo" data-enter>
          <img
            src="/images/tutoring-1200.webp"
            srcSet="/images/tutoring-640.webp 640w, /images/tutoring-1200.webp 1200w"
            sizes="(max-width: 810px) 90vw, 44vw"
            loading="lazy"
            decoding="async"
            width="1200"
            height="805"
            alt="A tutor working through an exercise with two students in a classroom"
          />
        </div>
        <div data-enter>
          <Label>About us</Label>
          <h2>{settings.copy.aboutHeading}</h2>
          {fill(settings.copy.aboutBody, settings.brand)
            .split(/\n+/)
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
        </div>
      </div>
    </section>
  )
}
export function FAQs({
  settings,
  support = false,
  open,
}: {
  settings: Settings
  support?: boolean
  open: OpenForm
}) {
  const [current, setCurrent] = useState(-1)
  return (
    <section id="faq" className="faq">
      <div className="wrap faq-layout">
        <div className="faq-aside" data-enter>
          <Label>FAQs</Label>
          <h2>{settings.copy.faqHeading}</h2>
          {support ? (
            <a className="text-link" href="#contact">
              Ask for support <ArrowRight size={17} />
            </a>
          ) : (
            <button className="text-link" onClick={() => open('Contact')}>
              Ask another question <ArrowRight size={17} />
            </button>
          )}
        </div>
        <div className="accordion" data-enter>
          {settings.faqs.map((faq, i) => {
            const expanded = current === i
            return (
              <article className={expanded ? 'question expanded' : 'question'} key={i}>
                <h3>
                  <button
                    aria-controls={'answer-' + i}
                    onClick={() => setCurrent(expanded ? -1 : i)}
                    aria-expanded={expanded}
                  >
                    {fill(faq.question, settings.brand)}
                    <span className="plus">
                      <Plus size={20} />
                    </span>
                  </button>
                </h3>
                <div className="answer" aria-hidden={!expanded} id={'answer-' + i}>
                  <div>
                    <p>{fill(faq.answer, settings.brand)}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
export function Closing({ settings, open }: { settings: Settings; open: OpenForm }) {
  return (
    <section className="closing dark">
      <div className="wrap closing-inner" data-enter>
        <div className="closing-mark" aria-hidden="true">
          <i />
          <i />
          <i />
          <img src={settings.brand.logo || '/mark.svg'} width="48" height="48" alt="" />
        </div>
        <h2>{settings.copy.closingHeading}</h2>
        <p>{settings.copy.closingBody}</p>
        <div className="btns">
          <button className="btn btn-blue" data-magnet onClick={() => open('Demo')}>
            Book Your Free Demo <ArrowUpRight size={18} />
          </button>
          <a className="btn btn-glass" data-magnet href="#pricing">
            Explore Pricing
          </a>
          <button className="closing-link" onClick={() => open('Contact')}>
            Contact Our Team <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  )
}
