import { useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  ChevronRight,
  Circle,
  CircleCheck,
  Eye,
  Inbox,
  MousePointer2,
  Trophy,
  type LucideIcon,
} from 'lucide-react'
import { type EventName, type Panel, type Settings, enquiryKinds, leadStatuses } from '../types'
import { Box, PanelIntro, Pills, shortDay, type ShowLead, type View } from './controls'
import { Empty, LeadRows, ScheduleList, scheduled } from './Inbox'
function lastDays(amount: number) {
  return Array.from({ length: amount }, (_, i) =>
    new Date(Date.now() - (amount - 1 - i) * 864e5).toISOString().slice(0, 10),
  )
}
const totals = (data: Panel, key: EventName, days: string[]) =>
  data.traffic.reduce((n, t) => n + (days.includes(t.day) ? t[key] : 0), 0)
function Metric({
  icon: Icon,
  label,
  n,
  detail,
}: {
  icon: LucideIcon
  label: string
  n: number
  detail: string
}) {
  return (
    <div className="metric">
      <div className="metric-head">
        <Icon size={19} />
        <span>{label}</span>
      </div>
      <b>{n.toLocaleString('en-IN')}</b>
      <small>{detail}</small>
    </div>
  )
}
function Traffic({ days, data }: { days: string[]; data: Panel }) {
  const [index, choose] = useState(0)
  const values = days.map((day) =>
    index === 0
      ? data.traffic.find((v) => v.day === day)?.pageView || 0
      : data.leads.filter((l) => l.created.startsWith(day)).length,
  )
  const sum = values.reduce((x, y) => x + y, 0)
  const max = Math.max(...values, 4),
    step = Math.ceil(max / 4)
  const scale = step * 4
  const tick = days.length === 7 ? 1 : 5
  return (
    <Box
      className="activity-box"
      title="Website activity"
      detail={
        sum.toLocaleString('en-IN') +
        ' ' +
        (index ? 'enquiries' : 'page views') +
        ' in ' +
        days.length +
        ' days · UTC'
      }
      extra={<Pills options={['Views', 'Enquiries']} index={index} choose={choose} label="Activity type" />}
    >
      <div className="traffic-chart" aria-label="Daily totals">
        {[0, 1, 2, 3, 4].map((i) => (
          <div className="chart-guide" key={i} style={{ bottom: i * 25 + '%' }}>
            <span>{i * step}</span>
          </div>
        ))}
        <div className="chart-bars">
          {values.map((v, i) => (
            <div
              key={i}
              aria-label={`${shortDay(new Date(days[i]))}: ${v}`}
              tabIndex={0}
              className="chart-bar"
            >
              <div style={{ height: `${(v * 100) / scale}%` }} />
              <span className="bar-bubble">
                {shortDay(new Date(days[i]))} · {v}
              </span>
              {(i % tick === 0 || i === days.length - 1) && (
                <small>
                  {days.length === 7
                    ? new Date(days[i]).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' })
                    : shortDay(new Date(days[i]))}
                </small>
              )}
            </div>
          ))}
        </div>
        {!sum && <span className="chart-empty">No {index ? 'enquiries' : 'page views'} in this period</span>}
      </div>
    </Box>
  )
}
function LaunchList({ settings: s, go }: { settings: Settings; go: (key: View) => void }) {
  const tasks: [View, string, boolean][] = [
    ['brand', 'Official contact details', !!s.brand.email && !!s.brand.whatsapp],
    ['pricing', 'Prices & inclusions', s.plans.every((p) => !!p.price && !!p.features.length)],
    ['policies', 'Review legal pages', Object.values(s.policies).every((p) => p.reviewed)],
    ['brand', 'Set public domain', !!s.brand.domain],
  ]
  const completed = tasks.filter((t) => t[2]).length
  return (
    <Box
      title="Launch checklist"
      detail={`${completed} of ${tasks.length} items complete`}
      className="launch-box"
    >
      <div className="launch-progress">
        <i style={{ width: `${(completed * 100) / tasks.length}%` }} />
      </div>
      <div>
        {tasks.map(([key, label, done]) => (
          <button key={label} onClick={() => go(key)} className={done ? 'completed' : ''}>
            {done ? <CircleCheck size={17} /> : <Circle size={17} />}
            <span>{label}</span>
            <ChevronRight size={15} />
          </button>
        ))}
      </div>
    </Box>
  )
}
function Breakdown({ title, values }: { title: string; values: [string, number][] }) {
  const total = values.reduce((s, [_, v]) => s + v, 0)
  return (
    <Box title={title} className="breakdown">
      <div>
        {values.map(([label, value], i) => (
          <div className="breakdown-item" key={i}>
            <div>
              <span>{label}</span>
              <b>{value}</b>
            </div>
            <div className="breakdown-track">
              <i style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Box>
  )
}
export function Overview({ data, show, go }: { data: Panel; show: ShowLead; go: (v: View) => void }) {
  const days = lastDays(7)
  const agenda = scheduled(data.leads)
  return (
    <>
      <PanelIntro
        title="Website overview"
        actions={
          <button className="btn btn-blue btn-sm" onClick={() => go('inbox')}>
            Open enquiries <ArrowRight />
          </button>
        }
      >
        Your website activity, enquiries and next steps.
      </PanelIntro>
      <div className="metric-grid">
        <Metric icon={Eye} label="Page views" n={totals(data, 'pageView', days)} detail="Last 7 days" />
        <Metric
          icon={Inbox}
          label="New enquiries"
          n={data.leads.filter((l) => l.status === 'New').length}
          detail="Awaiting a response"
        />
        <Metric
          icon={CalendarCheck2}
          label="Demos booked"
          n={
            agenda.filter(
              (l) => l.status === 'Demo scheduled' && new Date(l.nextAction).getTime() > Date.now(),
            ).length
          }
          detail="Upcoming confirmed demos"
        />
        <Metric
          icon={Trophy}
          label="Won"
          n={data.leads.filter((l) => l.status === 'Won').length}
          detail="All enquiries marked won"
        />
      </div>
      <div className="overview-grid">
        <Traffic days={days} data={data} />
        <LaunchList settings={data.settings} go={go} />
        <Box
          title="Latest enquiries"
          className="latest-box"
          extra={
            <button className="plain" onClick={() => go('inbox')}>
              View all <ArrowRight size={15} />
            </button>
          }
        >
          {data.leads.length ? (
            <LeadRows data={data.leads.slice(0, 4)} show={show} settings={data.settings} mini />
          ) : (
            <Empty
              title="Your inbox is ready"
              detail="Website enquiries appear here when a visitor submits a form."
            />
          )}
        </Box>
        <Box
          title="Next actions"
          extra={
            <button className="plain" onClick={() => go('agenda')}>
              Schedule <ArrowRight size={14} />
            </button>
          }
        >
          <ScheduleList data={agenda.slice(0, 4)} show={show} />
        </Box>
      </div>
    </>
  )
}
export function Analytics({ data }: { data: Panel }) {
  const [range, change] = useState(1)
  const days = lastDays(range ? 30 : 7)
  const leads = data.leads.filter((l) => days.includes(l.created.slice(0, 10)))
  const count = (e: EventName) => totals(data, e, days)
  const plans: [string, number][] = data.settings.plans.map((p) => [
    p.title,
    leads.filter((l) => l.packageId === p.id).length,
  ])
  plans.push(['Unspecified', leads.filter((l) => l.packageId === 'unsure').length])
  return (
    <>
      <PanelIntro
        title="Analytics"
        actions={
          <Pills index={range} choose={change} label="Reporting period" options={['7 days', '30 days']} />
        }
      >
        Daily totals for {shortDay(new Date(days[0]))} – {shortDay(new Date(days.at(-1)!))} (UTC).
      </PanelIntro>
      <div className="metric-grid">
        <Metric icon={Eye} n={count('pageView')} label="Page views" detail="All public pages" />
        <Metric
          icon={MousePointer2}
          n={count('tour')}
          label="Tour interactions"
          detail="Module clicks & tour starts"
        />
        <Metric icon={BarChart3} n={count('pricing')} label="Pricing views" detail="Once per page load" />
        <Metric icon={Inbox} n={leads.length} label="Enquiries" detail="Saved forms in this period" />
      </div>
      <div className="overview-grid analytics-grid">
        <Traffic data={data} days={days} />
        <Breakdown title="Package interest" values={plans} />
        <Breakdown
          title="Enquiry status"
          values={leadStatuses.map((s) => [s, leads.filter((l) => l.status === s).length])}
        />
        <div className="split-boxes">
          <Breakdown
            title="Request types"
            values={enquiryKinds.map((k) => [k, leads.filter((l) => l.kind === k).length])}
          />
          <Box title="Contact interactions" className="contact-stats">
            {[
              ['Form pop-ups opened', count('openForm')],
              ['WhatsApp clicks', count('whatsapp')],
              ['Email clicks', count('email')],
            ].map(([label, c]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{c}</strong>
              </div>
            ))}
          </Box>
        </div>
      </div>
      <p className="admin-caption">
        Views and clicks are aggregate events, not unique visitors. They can include repeat visits and your
        own website previews. Enquiry totals use the records currently in your inbox and exclude deleted
        records.
      </p>
    </>
  )
}
