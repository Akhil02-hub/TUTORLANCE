import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, GraduationCap, Menu, X } from 'lucide-react'
import { Stage } from './Stage'
import { featureIcons, Wordmark } from './shared'
import { modules, type Brand, type ModuleId, type Settings } from './types'

export type VisitTour = (id: ModuleId) => void
const sections = [
  ['home', 'Home'],
  ['features', 'Features'],
  ['how-it-works', 'How It Works'],
  ['pricing', 'Pricing'],
  ['about', 'About Us'],
  ['contact', 'Contact'],
]
export function Header({ brand, home, openDemo }: { brand: Brand; home: boolean; openDemo: () => void }) {
  const [menu, setMenu] = useState(false)
  const header = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState(home ? 'home' : '')
  const base = home ? '' : '/'
  useEffect(() => {
    const ids = sections.map(([id]) => id)
    const nodes = ids.map((id) => document.getElementById(id))
    let frame = 0
    const scroll = () => {
      frame = 0
      header.current?.classList.toggle('solid', window.scrollY > 10 || !home)
      if (home) {
        let latest = 0
        nodes.forEach((node, i) => {
          if (node && node.getBoundingClientRect().top < window.innerHeight * 0.36) latest = i
        })
        setActive(ids[latest])
      }
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(scroll)
    }
    window.addEventListener('scroll', request, { passive: true })
    scroll()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
    }
  }, [home])
  useEffect(() => {
    if (!menu) return
    header.current?.querySelector<HTMLAnchorElement>('#main-nav a')?.focus({ preventScroll: true })
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false)
        button.current?.focus()
      }
    }
    const blur = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setMenu(false)
    }
    window.addEventListener('keydown', esc)
    document.addEventListener('focusin', blur)
    document.addEventListener('pointerdown', blur)
    return () => {
      window.removeEventListener('keydown', esc)
      document.removeEventListener('focusin', blur)
      document.removeEventListener('pointerdown', blur)
    }
  }, [menu])
  function showDemo() {
    setMenu(false)
    openDemo()
  }
  return (
    <header ref={header} className={`site-header ${menu ? 'expanded' : ''} ${!home ? 'solid' : ''}`}>
      <div className="wrap header-inner">
        <Wordmark brand={brand} link={`${base}#home`} onClick={() => setMenu(false)} />
        <nav aria-label="Main navigation" id="main-nav" className={menu ? 'nav-links open' : 'nav-links'}>
          {sections.map(([id, label]) => (
            <a
              href={`${base}#${id}`}
              onClick={() => setMenu(false)}
              key={id}
              aria-current={active === id ? 'location' : undefined}
            >
              {label}
            </a>
          ))}
          <button className="btn btn-blue nav-mobile-cta" onClick={showDemo}>
            Book a Free Demo
            <ArrowUpRight />
          </button>
        </nav>
        <div className="header-actions">
          <button type="button" className="btn btn-white nav-cta" data-magnet onClick={showDemo}>
            Book a Free Demo <ArrowUpRight aria-hidden="true" size={18} />
          </button>
          <button
            type="button"
            ref={button}
            className="menu-toggle icon-btn"
            aria-controls="main-nav"
            aria-expanded={menu}
            aria-label={menu ? 'Close menu' : 'Open menu'}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
const labels = ['Students', 'Attendance', 'Fee Management', 'Reminders', 'Admissions', 'Analytics']
export function Hero({ settings, visit }: { settings: Settings; visit: VisitTour }) {
  const { brand, copy } = settings
  const scale = Math.max(0.73, Math.min(1, Math.sqrt(50 / (copy.headline.length + copy.accent.length))))
  return (
    <>
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-sky" aria-hidden="true" />
        <div className="wrap hero-inner">
          <div className="hero-left">
            <div className="hero-kicker fadein">
              <GraduationCap aria-hidden="true" size={18} /> {copy.eyebrow}
            </div>
            <h1
              id="hero-title"
              className="fadein"
              style={scale < 1 ? { fontSize: `calc(var(--headline) * ${scale})` } : undefined}
            >
              {copy.headline} <span>{copy.accent}</span>
            </h1>
            <p className="hero-description fadein">{copy.intro}</p>
            <div className="hero-buttons btns fadein">
              <a className="btn btn-blue" data-magnet href="#software" onClick={() => visit('students')}>
                Explore Our Software <ArrowRight aria-hidden="true" size={20} />
              </a>
              <a className="btn btn-glass" data-magnet href="#pricing">
                View Pricing
              </a>
            </div>
          </div>
          <Stage brand={brand} />
        </div>
      </section>
      <nav className="module-bar" aria-label="Explore product modules">
        <div className="wrap module-grid">
          {featureIcons.map((Icon, i) => (
            <a
              key={labels[i]}
              href="#software"
              onClick={() => visit(modules[i])}
              title={`Explore ${settings.features[i].title}`}
            >
              <Icon aria-hidden="true" />
              <span>{labels[i]}</span>
            </a>
          ))}
        </div>
      </nav>
    </>
  )
}
