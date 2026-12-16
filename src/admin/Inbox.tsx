import { useState } from 'react'
import {
  Calendar,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Inbox as Tray,
  Mail,
  Phone,
  Search,
  Trash2,
} from 'lucide-react'
import { Avatar, Dialog, errorText, isoLocal, request } from '../shared'
import { type Lead, type Settings, type Status, leadStatuses, enquiryKinds } from '../types'
import {
  Box,
  Busy,
  Field,
  PanelIntro,
  planLabel,
  type ShowLead,
  StatusPill,
  type Toast,
  when,
  zone,
} from './controls'

function download(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function csv(data: Lead[], settings: Settings) {
  function cell(raw: string | number | null) {
    let s = String(raw ?? '')
    if (/^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s
    return '"' + s.replaceAll('"', '""') + '"'
  }
  const header = [
    'ID',
    'Received (UTC)',
    'Type',
    'Full name',
    'Email',
    'Mobile',
    'Institute',
    'Students',
    'Package',
    'Message',
    'Preferred time (UTC)',
    'Status',
    'Next action (UTC)',
    'Notes',
  ]
  const rows = data.map((l) => [
    l.id,
    l.created,
    l.kind,
    l.name,
    l.email,
    l.mobile,
    l.institute,
    l.students,
    planLabel(l, settings),
    l.message,
    l.preferred,
    l.status,
    l.nextAction,
    l.notes,
  ])
  download(
    '\uFEFF' + [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n'),
    `enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
    'text/csv;charset=utf-8',
  )
}
function calendar(l: Lead) {
  const ics = (d: Date) => d.toISOString().split('.')[0].replace(/[-:]/g, '') + 'Z'
  const start = new Date(l.nextAction)
  const end = new Date(+start + 30 * 6e4)
  const title = `${l.status === 'Demo scheduled' ? 'Demo' : 'Follow-up'}: ${l.institute || l.name}`
    .replace(/[\r\n]/g, ' ')
    .replace(/([\\,;])/g, '\\$1')
  const doc = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Website Admin//Sales Calendar//EN',
    'BEGIN:VEVENT',
    `UID:contact-${l.id}-${ics(new Date(l.created))}@institute-site`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(start)}`,
    `DTEND:${ics(end)}`,
    `SUMMARY:${title}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
  download(doc, `follow-up-${l.id}.ics`, 'text/calendar;charset=utf-8')
}
export const scheduled = (leads: Lead[]) =>
  leads
    .filter((l) => l.nextAction && !['Won', 'Closed'].includes(l.status))
    .sort((a, b) => a.nextAction.localeCompare(b.nextAction))
export function Empty({ title, detail, clock = false }: { title: string; detail: string; clock?: boolean }) {
  return (
    <div className="inbox-empty">
      <span>{clock ? <CalendarClock /> : <Tray />}</span>
      <h3>{title}</h3>
      <p>{detail}</p>
    </div>
  )
}
export function LeadRows({
  data,
  show,
  settings,
  mini = false,
}: {
  data: Lead[]
  show: ShowLead
  settings: Settings
  mini?: boolean
}) {
  return (
    <div className={'lead-rows' + (mini ? ' mini' : '')}>
      <div className="lead-row label-row">
        <span>Contact</span>
        <span>Request</span>
        {!mini && <span>Package</span>}
        <span>Status</span>
        <span>Received</span>
        <span />
      </div>
      {data.map((l) => (
        <button
          className="lead-row"
          key={l.id}
          onClick={() => show(l)}
          aria-label={`Open enquiry from ${l.name}`}
        >
          <span className="lead-name">
            <Avatar size={35} name={l.name} />
            <span>
              <strong>{l.name}</strong>
              <small>{l.institute || l.email}</small>
            </span>
          </span>
          <span className="lead-kind">{l.kind}</span>
          {!mini && <span className="lead-plan">{planLabel(l, settings)}</span>}
          <span className="lead-stage">
            <StatusPill status={l.status} />
          </span>
          <span className="lead-date">{when(l.created)}</span>
          <ChevronRight size={16} />
        </button>
      ))}
    </div>
  )
}
function Drop({
  label,
  options,
  selected,
  set,
}: {
  label: string
  options: string[]
  selected: string
  set: (s: string) => void
}) {
  return (
    <div className="select-box">
      <select value={selected} aria-label={label} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown size={16} />
    </div>
  )
}
export function Inbox({ data, settings, show }: { data: Lead[]; settings: Settings; show: ShowLead }) {
  const first = 'All statuses',
    type = 'All requests',
    plan = 'All packages'
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(first)
  const [kind, setKind] = useState(type)
  const [pack, setPack] = useState(plan)
  const [page, changePage] = useState(1)
  const results = data.filter(
    (l) =>
      (status === first || l.status === status) &&
      (kind === type || l.kind === kind) &&
      (pack === plan || planLabel(l, settings) === pack) &&
      [l.name, l.mobile, l.email, l.institute, l.message, l.notes]
        .join(' ')
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
  )
  const size = 12,
    pages = Math.max(1, Math.ceil(results.length / size))
  const position = Math.min(page, pages)
  const shown = results.slice((position - 1) * size, position * size)
  function clear() {
    setSearch('')
    setStatus(first)
    setKind(type)
    setPack(plan)
    changePage(1)
  }
  return (
    <>
      <PanelIntro
        title="Enquiries"
        actions={
          <button
            className="btn btn-light btn-sm"
            disabled={!results.length}
            onClick={() => csv(results, settings)}
          >
            <Download size={17} /> Export CSV
          </button>
        }
      >
        Track demo requests, pricing questions, contact messages and support.
      </PanelIntro>
      <Box className="inbox-box">
        <div className="lead-filters">
          <div className="lead-search">
            <Search size={16} />
            <input
              value={search}
              type="search"
              onChange={(e) => {
                setSearch(e.target.value)
                changePage(1)
              }}
              placeholder="Find an enquiry"
              aria-label="Search enquiries"
            />
          </div>
          <Drop
            selected={status}
            set={(x) => {
              setStatus(x)
              changePage(1)
            }}
            label="Filter status"
            options={[first, ...leadStatuses]}
          />
          <Drop
            selected={kind}
            set={(x) => {
              setKind(x)
              changePage(1)
            }}
            label="Filter request type"
            options={[type, ...enquiryKinds]}
          />
          <Drop
            selected={pack}
            set={(x) => {
              setPack(x)
              changePage(1)
            }}
            label="Filter packages"
            options={[plan, ...settings.plans.map((p) => p.title), 'Not specified']}
          />
        </div>
        {shown.length ? (
          <LeadRows data={shown} show={show} settings={settings} />
        ) : (
          <>
            <Empty
              title={data.length ? 'No matching enquiries' : 'No enquiries yet'}
              detail={
                data.length
                  ? 'Try a different search or clear your filters.'
                  : 'New website submissions will be saved here, ready for follow-up.'
              }
            />
            {!!data.length && (
              <button className="plain reset-inbox" onClick={clear}>
                Clear filters
              </button>
            )}
          </>
        )}
        <div className="inbox-bottom">
          <span>
            {results.length} {results.length === 1 ? 'enquiry' : 'enquiries'}
          </span>
          {pages > 1 && (
            <div>
              <button
                className="icon-btn"
                aria-label="Previous page"
                disabled={position === 1}
                onClick={() => changePage(position - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {position} / {pages}
              <button
                className="icon-btn"
                disabled={position === pages}
                onClick={() => changePage(position + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </Box>
      <p className="admin-caption">
        Times: {zone}. CSV export includes all matching enquiries in UTC. Store exports privately.
      </p>
    </>
  )
}
export function ScheduleList({ data, show }: { data: Lead[]; show: ShowLead }) {
  if (!data.length)
    return (
      <Empty
        title="No follow-ups scheduled"
        detail="Set a date and time in an enquiry to add it to this schedule."
        clock
      />
    )
  return (
    <div className="schedule-list">
      {data.map((l) => {
        const whenDue = new Date(l.nextAction)
        const past = whenDue.getTime() < Date.now()
        return (
          <button className="schedule-line" onClick={() => show(l)} key={l.id}>
            <span className="day-chip">
              <span>{whenDue.toLocaleString('en-IN', { month: 'short' })}</span>
              {whenDue.getDate()}
            </span>
            <span className="schedule-info">
              <strong>{l.name}</strong>
              <small>
                {l.status === 'Demo scheduled' ? 'Demo' : 'Follow-up'} ·{' '}
                {whenDue.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })}
              </small>
            </span>
            {past && <span className="past">Due</span>}
            <ChevronRight size={16} />
          </button>
        )
      })}
    </div>
  )
}
export function Schedule({ data, show }: { data: Lead[]; show: ShowLead }) {
  const agenda = scheduled(data)
  const waiting = data.filter((l) => l.preferred && !l.nextAction && ['New', 'Contacted'].includes(l.status))
  return (
    <>
      <PanelIntro title="Schedule">
        Times shown in {zone}. Confirm a demo directly with the visitor before scheduling it.
      </PanelIntro>
      <div className="agenda-grid">
        <Box title="Demos & next actions" detail="Sorted by date. Completed or closed items are not shown.">
          <ScheduleList data={agenda} show={show} />
        </Box>
        <Box title="Suggested times" detail="Visitors waiting for confirmation.">
          {waiting.length ? (
            waiting.map((l) => (
              <button className="schedule-line" onClick={() => show(l)} key={l.id}>
                <span className="lead-clock">
                  <Clock3 size={20} />
                </span>
                <span className="schedule-info">
                  <strong>{l.name}</strong>
                  <small>{when(l.preferred, true)}</small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))
          ) : (
            <Empty
              title="No time requests"
              detail="Visitors can optionally suggest a time on the demo form."
              clock
            />
          )}
        </Box>
      </div>
    </>
  )
}
export function LeadDetail({
  lead: l,
  settings,
  close,
  record,
  toast,
}: {
  lead: Lead
  settings: Settings
  close: () => void
  record: (id: number, value: Lead | null) => void
  toast: Toast
}) {
  const [status, setStatus] = useState<Status>(l.status)
  const [notes, setNotes] = useState(l.notes)
  const [time, setTime] = useState(l.nextAction ? isoLocal(new Date(l.nextAction)) : '')
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const ended = status === 'Closed' || status === 'Won'
  async function save(remove = false) {
    if (!remove && status === 'Demo scheduled' && !time) {
      setError('Set the date and time of the confirmed demo.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const updates = {
        notes,
        status,
        nextAction: !ended && time ? new Date(time).toISOString() : '',
        updated: l.updated,
      }
      const result = await request<Pick<Lead, 'notes' | 'status' | 'nextAction' | 'updated'>>(
        `/api/owner/leads/${l.id}`,
        remove ? 'DELETE' : 'PATCH',
        remove ? { updated: l.updated } : updates,
      )
      record(l.id, remove ? null : { ...l, ...result })
      close()
      toast(remove ? 'Enquiry deleted.' : 'Enquiry saved.')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }
  function changeStatus(next: Status) {
    setStatus(next)
    if (next === 'Demo completed' && status === 'Demo scheduled') setTime('')
  }
  return (
    <Dialog
      title={l.name}
      label={`${l.kind} · #${l.id}`}
      subtitle={`Received ${when(l.created, true)}`}
      onClose={() => {
        if (!busy) close()
      }}
      className="lead-detail"
    >
      <div className="detail-links">
        <a href={'mailto:' + l.email}>
          <Mail size={16} />
          {l.email}
        </a>
        {l.mobile && (
          <a href={'tel:' + l.mobile.replace(/[^\d+]/g, '')}>
            <Phone size={16} />
            {l.mobile}
          </a>
        )}
      </div>
      <div className="request-info">
        <dl>
          <div>
            <dt>Institute</dt>
            <dd>{l.institute || 'Not provided'}</dd>
          </div>
          <div>
            <dt>Students</dt>
            <dd>{l.students ?? '—'}</dd>
          </div>
          <div>
            <dt>Package</dt>
            <dd>{planLabel(l, settings)}</dd>
          </div>
        </dl>
        {l.message && <p>{l.message}</p>}
        {l.preferred && (
          <div className="preferred">
            <CalendarClock size={17} />
            <span>
              Preferred time
              <br />
              <strong>{when(l.preferred, true)}</strong>
            </span>
            <button
              className="plain"
              onClick={() => {
                setStatus('Demo scheduled')
                setTime(isoLocal(new Date(l.preferred)))
              }}
            >
              Use time
            </button>
          </div>
        )}
      </div>
      <div className="admin-fields">
        <div className="admin-fields cols-2">
          <div className="field">
            <label htmlFor="leadStatus">Enquiry status</label>
            <div className="select-box">
              <select id="leadStatus" value={status} onChange={(e) => changeStatus(e.target.value as Status)}>
                {leadStatuses.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <ChevronDown size={17} />
            </div>
          </div>
          {!ended && (
            <Field
              type="datetime-local"
              label={status === 'Demo scheduled' ? 'Confirmed demo time' : 'Next action (optional)'}
              value={time}
              onValue={setTime}
            />
          )}
        </div>
        <div className="time-guidance">
          <span className="panel-hint">
            {!ended && `${zone} · `}Updates are internal. No messages are sent automatically.
          </span>
          {!!l.nextAction && !ended && (
            <button className="plain" onClick={() => calendar(l)}>
              <Calendar size={14} /> Export saved time (.ics)
            </button>
          )}
        </div>
        <Field
          label="Private notes"
          value={notes}
          onValue={setNotes}
          area
          rows={4}
          maxLength={8000}
          placeholder="Add a follow-up note or meeting link"
        />
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {confirm ? (
        <div className="confirm-remove">
          <p>Permanently delete this enquiry and your notes?</p>
          <div className="panel-actions">
            <button className="btn btn-light btn-sm" onClick={() => setConfirm(false)}>
              Keep
            </button>
            <button disabled={busy} className="btn btn-sm danger-fill" onClick={() => save(true)}>
              Delete permanently
            </button>
          </div>
        </div>
      ) : (
        <div className="lead-end">
          <button
            type="button"
            aria-label="Delete enquiry"
            className="icon-btn danger"
            onClick={() => setConfirm(true)}
          >
            <Trash2 size={18} />
          </button>
          <button type="button" className="btn btn-sm btn-blue" disabled={busy} onClick={() => save()}>
            {busy ? <Busy /> : <Check />}Save changes
          </button>
        </div>
      )}
    </Dialog>
  )
}
