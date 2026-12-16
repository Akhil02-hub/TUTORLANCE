import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  LockKeyhole,
  Youtube,
  type LucideIcon,
} from 'lucide-react'
import { Header, Hero } from './FirstScreen'
import { About, Benefits, Closing, Compare, FAQs, Features, Pricing, Steps } from './Sections'
import { Tour } from './Tour'
import { Contact, FormDialog, type ModalState, type OpenForm } from './Forms'
import {
  fill,
  type Page,
  type Settings,
  type ModuleId,
  type PolicyId,
  policyPaths,
  policyTitles,
  socialNames,
} from './types'
import { ButtonLink, ContactLinks, Label, noMotion, track, Wordmark } from './shared'

const platformIcons: Record<string, LucideIcon> = {
  Instagram,
  Facebook,
  LinkedIn: Linkedin,
  YouTube: Youtube,
}
const ids = Object.keys(policyPaths) as PolicyId[]
function Footer({ settings, open, year }: { settings: Settings; open: OpenForm; year: number }) {
  const { brand, copy } = settings
  const socials = socialNames.filter((s) => brand.socials[s])
  return (
    <footer className="site-footer dark">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-info">
            <Wordmark brand={brand} link="/#home" />
            <p>{copy.footer}</p>
            <ContactLinks brand={brand} compact />
            {!!socials.length && (
              <div className="socials">
                {socials.map((key) => {
                  const Icon = platformIcons[key]
                  return (
                    <a
                      key={key}
                      href={brand.socials[key]}
                      aria-label={key}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {Icon ? (
                        <Icon size={18} />
                      ) : (
                        <svg
                          aria-hidden="true"
                          height="16"
                          width="16"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M18.9 2h3.7l-8.1 9.3L24 22h-7.5l-5.9-6.7-6 6.7H.8l8-9.1L0 2h7.7l5.34 6.1L18.9 2Zm-1.33 18h2.07L6.55 4H4.34Z" />
                        </svg>
                      )}
                    </a>
                  )
                })}
              </div>
            )}
          </div>
          <nav aria-label="Company">
            <h2>Company</h2>
            <a href="/#about">About Us</a>
            <a href="/#contact">Contact Us</a>
            <a href="/#software">Our Software</a>
          </nav>
          <nav aria-label="Product">
            <h2>Product</h2>
            <a href="/#features">Features</a>
            <a href="/#pricing">Pricing</a>
            <button onClick={() => open('Demo')}>Book a Demo</button>
          </nav>
          <nav aria-label="Support">
            <h2>Support</h2>
            <a href="/#faq">FAQ</a>
            <a href="/support">Help and Support</a>
          </nav>
          <nav aria-label="Legal">
            <h2>Legal</h2>
            {ids.map((id) => (
              <a href={policyPaths[id]} key={id}>
                {policyTitles[id]}
              </a>
            ))}
          </nav>
        </div>
        <div className="footer-base">
          <span>
            © {year} {brand.legalName || brand.name}. All rights reserved.
          </span>
          <a href="/admin">
            <LockKeyhole size={14} />
            Owner sign-in
          </a>
        </div>
      </div>
    </footer>
  )
}
export function PolicyText({ text }: { text: string }) {
  return (
    <div className="policy-text">
      {text.split(/\n+/).map((block, i) => {
        const t = block.trim()
        if (t.startsWith('## ')) return <h2 key={i}>{t.slice(3)}</h2>
        if (t.startsWith('- '))
          return (
            <p className="policy-bullet" key={i}>
              {t.slice(2)}
            </p>
          )
        return t ? <p key={i}>{t}</p> : null
      })}
    </div>
  )
}
function Legal({ id, settings, open }: { id: PolicyId; settings: Settings; open: OpenForm }) {
  const { brand, policies } = settings
  const policy = policies[id]
  return (
    <div className="subpage legal-page">
      <div className="wrap legal-area">
        <aside className="legal-side">
          <a href="/" className="back-link">
            <ArrowLeft size={17} />
            Back home
          </a>
          <nav aria-label="Policies">
            {ids.map((key) => (
              <a href={policyPaths[key]} key={key} aria-current={id === key ? 'page' : undefined}>
                {policyTitles[key]}
              </a>
            ))}
          </nav>
        </aside>
        <article className="policy-doc">
          <Label>Legal</Label>
          <h1>{policyTitles[id]}</h1>
          <div className="policy-meta">
            {!policy.reviewed && <span>Draft · Pending review</span>}
            {policy.date && (
              <>
                Updated{' '}
                {new Date(policy.date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  timeZone: 'UTC',
                })}
              </>
            )}
          </div>
          <PolicyText text={fill(policy.text, brand)} />
          <div className="policy-contact">
            <h2>Contact {brand.name}</h2>
            <ContactLinks brand={brand} compact />
            <button className="text-link" onClick={() => open('Contact')}>
              Send a question <ArrowRight size={18} />
            </button>
          </div>
        </article>
      </div>
    </div>
  )
}
function Support({ settings, open }: { settings: Settings; open: OpenForm }) {
  return (
    <div className="subpage support-page">
      <div className="support-banner dark">
        <div className="wrap">
          <Label>{settings.brand.name}</Label>
          <h1>Help and Support</h1>
          <p>Find an answer or send a question to the team.</p>
          <div className="btns">
            <a className="btn btn-white" href="#faq">
              Read FAQs <ArrowRight size={18} />
            </a>
            <a className="btn btn-glass" href="#contact">
              Contact support
            </a>
          </div>
        </div>
      </div>
      <FAQs settings={settings} open={open} support />
      <Contact settings={settings} open={open} support />
    </div>
  )
}
function NotFound() {
  return (
    <div className="subpage not-found dark">
      <div className="wrap">
        <Label>Error 404</Label>
        <h1>That page can’t be found.</h1>
        <p>The link may have changed. Head back to the website or explore the software.</p>
        <div className="btns">
          <ButtonLink href="/" primary>
            Back home
          </ButtonLink>
          <a className="btn btn-glass" href="/#software">
            Explore our software
          </a>
        </div>
      </div>
    </div>
  )
}
function useMotion() {
  useEffect(() => {
    if (noMotion() || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (items) => {
        for (const item of items) {
          if (item.isIntersecting && item.target.classList.contains('ready-to-reveal'))
            item.target.classList.replace('ready-to-reveal', 'revealing')
          if (item.target.classList.contains('orbit-wrap'))
            item.target.classList.toggle('viewable', item.isIntersecting)
          else if (item.isIntersecting) io.unobserve(item.target)
        }
      },
      { rootMargin: '0px 0px 80px' },
    )
    document.querySelectorAll<HTMLElement>('[data-enter]').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight + 80) el.classList.add('ready-to-reveal')
      io.observe(el)
    })
    const controller = new AbortController()
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      document.querySelectorAll<HTMLElement>('[data-tilt], [data-magnet]').forEach((el) => {
        const tilt = el.hasAttribute('data-tilt')
        let frame = 0
        el.addEventListener(
          'pointermove',
          (event) => {
            if (event.pointerType !== 'mouse') return
            if (frame) cancelAnimationFrame(frame)
            frame = requestAnimationFrame(() => {
              const box = el.getBoundingClientRect()
              const x = (event.clientX - box.left) / box.width - 0.5
              const y = (event.clientY - box.top) / box.height - 0.5
              if (tilt) {
                el.style.setProperty('--cursorX', `${50 + x * 100}%`)
                el.style.setProperty('--cursorY', `${50 + y * 100}%`)
                el.style.setProperty('--rx', -y * 4.1 + 'deg')
                el.style.setProperty('--ry', x * 4.1 + 'deg')
              } else {
                el.style.setProperty('--mx', x * 7 + 'px')
                el.style.setProperty('--my', y * 5 + 'px')
              }
            })
          },
          { signal: controller.signal },
        )
        el.addEventListener(
          'pointerleave',
          () => {
            cancelAnimationFrame(frame)
            for (const key of ['--rx', '--ry', '--mx', '--my']) el.style.removeProperty(key)
          },
          { signal: controller.signal },
        )
      })
    }
    return () => {
      io.disconnect()
      controller.abort()
    }
  }, [])
}
export function Website({ settings, path, year }: Page) {
  const [modal, setModal] = useState<ModalState | null>(null)
  const [module, setModule] = useState<ModuleId>('students')
  const open: OpenForm = (kind, packageId) => {
    setModal({ kind, packageId })
    track('openForm')
  }
  const home = path === '/'
  const policy = ids.find((i) => policyPaths[i] === path)
  useMotion()
  useEffect(() => {
    track('pageView')
  }, [])
  function visit(id: ModuleId) {
    setModule(id)
    track('tour')
  }
  return (
    <>
      <a href="#main" className="skip">
        Skip to main content
      </a>
      <Header brand={settings.brand} home={home} openDemo={() => open('Demo')} />
      <main id="main">
        {home ? (
          <>
            <Hero settings={settings} visit={visit} />
            <Compare settings={settings} />
            <Features settings={settings} visit={visit} />
            <Tour
              title={settings.copy.demoHeading}
              active={module}
              onChange={setModule}
              brand={settings.brand}
            />
            <Steps settings={settings} />
            <Pricing settings={settings} open={open} />
            <Benefits settings={settings} />
            <About settings={settings} />
            <FAQs settings={settings} open={open} />
            <Contact settings={settings} open={open} />
            <Closing settings={settings} open={open} />
          </>
        ) : path === '/support' ? (
          <Support settings={settings} open={open} />
        ) : policy ? (
          <Legal id={policy} settings={settings} open={open} />
        ) : (
          <NotFound />
        )}
      </main>
      <Footer settings={settings} year={year} open={open} />
      {modal && <FormDialog modal={modal} settings={settings} onClose={() => setModal(null)} />}
    </>
  )
}
