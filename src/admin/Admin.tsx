import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  FileCheck,
  Globe2,
  HelpCircle,
  Inbox as InboxIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelsTopLeft,
  RefreshCw,
  Tags,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { Brand, Lead, LoginState, Panel, Settings } from '../types'
import { ApiError, Avatar, Wordmark, errorText, request } from '../shared'
import { Access, Account } from './Login'
import { EditorScreen } from './Editors'
import { Inbox, LeadDetail, Schedule } from './Inbox'
import { Analytics, Overview } from './Overview'
import { Busy, editorViews, titles, type EditorView, type View } from './controls'
import './admin.css'
const links: [View, LucideIcon][] = [
  ['overview', LayoutDashboard],
  ['inbox', InboxIcon],
  ['agenda', CalendarDays],
  ['insights', BarChart3],
  ['pricing', Tags],
  ['brand', Globe2],
  ['content', PanelsTopLeft],
  ['questions', HelpCircle],
  ['policies', FileCheck],
  ['account', CircleUserRound],
]
function hashView(): View {
  const key = location.hash.slice(1) as View
  return links.some(([v]) => v === key) ? key : 'overview'
}
function Loader({ message, retry }: { message: string; retry: () => void }) {
  return (
    <main className="owner-status dark">
      {message ? (
        <>
          <p>{message}</p>
          <button className="btn btn-white btn-sm" onClick={retry}>
            Try again
          </button>
          <a href="/">Return home</a>
        </>
      ) : (
        <>
          <Busy />
          <p role="status">Opening the dashboard…</p>
        </>
      )}
    </main>
  )
}
export default function Admin({ brand }: { brand: Brand }) {
  const [session, enter] = useState<LoginState | null>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [view, setView] = useState<View>(hashView)
  const [nav, setNav] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState('')
  const [lead, showLead] = useState<Lead | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const handle = useRef(0)
  const menu = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLElement>(null)
  function toast(msg: string) {
    setNote(msg)
    window.clearTimeout(handle.current)
    handle.current = window.setTimeout(() => setNote(''), 3800)
  }
  async function identify() {
    setError('')
    try {
      const verified = await request<LoginState>('/api/owner/session')
      enter(verified)
    } catch (err) {
      setError(errorText(err))
    }
  }
  async function reload(quiet = false) {
    if (!quiet) setBusy(true)
    try {
      const value = await request<Panel>('/api/owner/dashboard')
      setPanel(value)
      setError('')
    } catch (err) {
      if (err instanceof ApiError && err.code === 401) {
        setDirty(false)
        showLead(null)
        setPanel(null)
        enter({ authenticated: false, setup: false })
      }
      setError(errorText(err))
    } finally {
      if (!quiet) setBusy(false)
    }
  }
  useEffect(() => {
    void identify()
  }, [])
  useEffect(() => {
    if (session?.authenticated) void reload()
  }, [session?.authenticated])
  useEffect(() => {
    if (!session?.authenticated || editorViews.includes(view) || view === 'account' || lead) return
    const live = () => {
      if (document.visibilityState === 'visible') void reload(true)
    }
    const id = window.setInterval(live, 60000)
    document.addEventListener('visibilitychange', live)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', live)
    }
  }, [session?.authenticated, view, lead])
  useEffect(() => {
    const check = (e: BeforeUnloadEvent) => {
      if (!dirty) return
      e.preventDefault()
      e.returnValue = ''
    }
    const back = () => {
      const v = hashView()
      if (v === view) return
      if (dirty && !window.confirm('Leave without publishing your changes?')) {
        history.replaceState(null, '', '#' + view)
        return
      }
      setDirty(false)
      setNav(false)
      showLead(null)
      setView(v)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('beforeunload', check)
    window.addEventListener('hashchange', back)
    return () => {
      window.removeEventListener('beforeunload', check)
      window.removeEventListener('hashchange', back)
    }
  }, [view, dirty])
  useEffect(() => {
    if (!nav) return
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNav(false)
        menu.current?.focus()
      }
    }
    const focus = (e: FocusEvent) => {
      if (!navRef.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node))
        setNav(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('focusin', focus)
    navRef.current?.querySelector<HTMLButtonElement>('[aria-current]')?.focus()
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('focusin', focus)
    }
  }, [nav])
  useEffect(() => {
    if (session?.authenticated) document.title = `${titles[view]} — Owner area`
  }, [view, session?.authenticated])
  function go(v: View) {
    setNav(false)
    if (view === v) return
    setNote('')
    if (dirty && !window.confirm('Discard unpublished changes?')) return
    setDirty(false)
    history.pushState(null, '', '#' + v)
    setView(v)
    setError('')
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (!editorViews.includes(v)) void reload(true)
  }
  async function signOut() {
    if (dirty && !window.confirm('Discard unpublished changes and sign out?')) return
    try {
      await request('/api/owner/logout', 'POST', {})
      setDirty(false)
      setPanel(null)
      setNav(false)
      history.replaceState(null, '', '/admin')
      setView('overview')
      setError('')
      enter({ authenticated: false, setup: false })
      document.title = 'Owner sign-in'
    } catch (err) {
      toast(errorText(err))
    }
  }
  if (!session) return <Loader message={error} retry={identify} />
  if (!session.authenticated)
    return (
      <Access
        setup={session.setup}
        brand={brand}
        enter={(s) => {
          enter(s)
          setError('')
        }}
        message={error}
      />
    )
  if (!panel) return <Loader message={error} retry={() => reload()} />
  const newCount = panel.leads.filter((l) => l.status === 'New').length
  const current = panel.settings.brand
  const updateLeads = (id: number, value: Lead | null) =>
    setPanel((p) =>
      p
        ? {
            ...p,
            leads: value ? p.leads.map((l) => (l.id === id ? value : l)) : p.leads.filter((l) => l.id !== id),
          }
        : p,
    )
  const save = (settings: Settings, version: number) => setPanel((p) => (p ? { ...p, settings, version } : p))
  function navLinks(start: number, end: number) {
    return links.slice(start, end).map(([key, Icon]) => (
      <button key={key} onClick={() => go(key)} aria-current={key === view ? 'page' : undefined}>
        <Icon size={18} />
        {titles[key]}
        {key === 'inbox' && newCount > 0 && <span className="inbox-count">{newCount}</span>}
      </button>
    ))
  }
  return (
    <div className={'owner-panel' + (nav ? ' nav-open' : '')}>
      {nav && <div className="admin-shade" onClick={() => setNav(false)} />}
      <aside className="owner-sidebar" ref={navRef} id="owner-sidebar">
        <div className="sidebar-title">
          <Wordmark brand={current} />
          <button className="icon-btn close-admin" aria-label="Close menu" onClick={() => setNav(false)}>
            <X size={22} />
          </button>
        </div>
        <nav aria-label="Dashboard sections">
          <div className="nav-group">
            <h2>Workspace</h2>
            {navLinks(0, 4)}
          </div>
          <div className="nav-group">
            <h2>Website</h2>
            {navLinks(4, 9)}
          </div>
          <div className="nav-group owner-links">
            {navLinks(9, 10)}
            <button onClick={signOut}>
              <LogOut size={17} />
              Sign out
            </button>
          </div>
        </nav>
      </aside>
      <div className="owner-body">
        <header className="admin-header">
          <button
            className="icon-btn admin-toggle"
            aria-label="Open dashboard navigation"
            ref={menu}
            aria-expanded={nav}
            aria-controls="owner-sidebar"
            onClick={() => setNav(!nav)}
          >
            <Menu size={21} />
          </button>
          <span className="admin-path">
            <span>
              Owner area <ChevronRight size={16} />
            </span>
            {titles[view]}
          </span>
          <div className="admin-tools">
            {!editorViews.includes(view) && view !== 'account' && (
              <button
                className="icon-btn"
                aria-label="Refresh data"
                title="Refresh data"
                onClick={() => reload()}
                disabled={busy}
              >
                <RefreshCw size={16} className={busy ? 'spin' : ''} />
              </button>
            )}
            <a href="/" target="_blank" rel="noopener noreferrer">
              View site <ArrowUpRight size={15} />
            </a>
            <button
              type="button"
              aria-label="Owner account settings"
              onClick={() => go('account')}
              title={session.email}
            >
              <Avatar name={session.email || 'Owner'} size={34} />
            </button>
          </div>
        </header>
        <main className="admin-main" key={view}>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          {view === 'overview' && <Overview data={panel} go={go} show={showLead} />}
          {view === 'inbox' && <Inbox data={panel.leads} settings={panel.settings} show={showLead} />}
          {view === 'agenda' && <Schedule data={panel.leads} show={showLead} />}
          {view === 'insights' && <Analytics data={panel} />}
          {editorViews.includes(view) && (
            <EditorScreen
              view={view as EditorView}
              settings={panel.settings}
              version={panel.version}
              published={save}
              onDirty={setDirty}
              toast={toast}
            />
          )}
          {view === 'account' && (
            <Account
              email={session.email!}
              updateEmail={(email) => enter({ ...session, email })}
              toast={toast}
            />
          )}
        </main>
      </div>
      {!!lead && (
        <LeadDetail
          key={lead.id}
          lead={lead}
          settings={panel.settings}
          close={() => showLead(null)}
          record={updateLeads}
          toast={toast}
        />
      )}
      {note && (
        <div className="owner-toast" role="status">
          <CheckCircle2 size={19} />
          {note}
          <button className="icon-btn" aria-label="Dismiss notice" onClick={() => setNote('')}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
