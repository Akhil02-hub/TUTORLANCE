import { useState, useRef, type KeyboardEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  Bell,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Info,
  RotateCcw,
  Search,
  UserRoundPlus,
  Wallet,
  X,
} from 'lucide-react'
import { type Brand, modules, type ModuleId, rupees } from './types'
import { Avatar, Dialog, featureIcons, moduleNames, Heading, track } from './shared'

// Fictional examples for this page only. No student actions make network requests.
const samples = [
  {
    name: 'Ananya Rao',
    photo: 'a',
    id: 'ST-1042',
    course: 'Mathematics',
    batch: 'Class 12',
    paid: false,
    amount: 4500,
    attended: [true, true, false, true, true],
  },
  {
    name: 'Arjun Nair',
    photo: 'b',
    id: 'ST-1043',
    course: 'Physics',
    batch: 'Class 11',
    paid: true,
    amount: 3600,
    attended: [true, true, true, true, true],
  },
  {
    name: 'Diya Kapoor',
    photo: 'c',
    id: 'ST-1044',
    course: 'Chemistry',
    batch: 'Class 12',
    paid: true,
    amount: 4250,
    attended: [true, false, true, true, true],
  },
  {
    name: 'Rohan Iyer',
    photo: '',
    id: 'ST-1045',
    course: 'Mathematics',
    batch: 'Class 11',
    paid: false,
    amount: 4000,
    attended: [false, true, true, true, false],
  },
  {
    name: 'Meera Reddy',
    photo: '',
    id: 'ST-1046',
    course: 'Physics',
    batch: 'Class 12',
    paid: true,
    amount: 4500,
    attended: [true, true, true, true, true],
  },
]
const exampleEnquiries = [
  { name: 'Kabir Shah', course: 'Mathematics', date: '8 May', status: 'New' },
  { name: 'Riya Das', course: 'Physics', date: '7 May', status: 'Follow-up' },
  { name: 'Ravi Mehta', course: 'Chemistry', date: '6 May', status: 'Follow-up' },
  { name: 'Nitya Joshi', course: 'Physics', date: '5 May', status: 'Admitted' },
  { name: 'Ishaan Roy', course: 'Chemistry', date: '4 May', status: 'Admitted' },
]
const enquiryStages = ['New', 'Follow-up', 'Admitted']
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
type Student = (typeof samples)[number]
type Enquiry = (typeof exampleEnquiries)[number]
const percent = (list: boolean[]) => Math.round((list.filter(Boolean).length / list.length) * 100) + '%'
const sum = (students: Student[]) => students.reduce((a, s) => a + s.amount, 0)
const paidValue = (s: Student[]) => sum(s.filter((r) => r.paid))
const presentCount = (s: Student[], d: number) => s.filter((r) => r.attended[d]).length

function Select({
  label,
  options,
  value,
  change,
}: {
  label: string
  options: string[]
  value: string
  change: (v: string) => void
}) {
  return (
    <div className="tour-select">
      <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown size={15} />
    </div>
  )
}
function Name({ s }: { s: Student | Enquiry }) {
  return (
    <div className="sample-person">
      <Avatar name={s.name} photo={'photo' in s ? s.photo : undefined} size={35} />
      <div>
        <strong>{s.name}</strong>
        <small>{'id' in s ? s.id : s.course}</small>
      </div>
    </div>
  )
}
function StatusBadge({ paid }: { paid: boolean }) {
  return <span className={'fee-status ' + (paid ? 'paid' : 'due')}>{paid ? 'Paid' : 'Due'}</span>
}
function PanelTitle({ title, summary, children }: { title: string; summary?: string; children?: ReactNode }) {
  return (
    <div className="demo-head">
      <div>
        <h3>{title}</h3>
        {summary && <p aria-live="polite">{summary}</p>}
      </div>
      {children}
    </div>
  )
}
function Table({ cols, children, kind }: { cols: string[]; children: ReactNode; kind: string }) {
  return (
    <table className={'sample-table ' + kind}>
      <thead>
        <tr>
          {cols.map((c) => (
            <th scope="col" key={c}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  )
}
function StudentScreen({ students }: { students: Student[] }) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('All classes')
  const [person, show] = useState<Student | null>(null)
  const rows = students.filter(
    (s) =>
      (group === 'All classes' || group === s.batch) &&
      [s.name, s.id, s.course].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <PanelTitle title="Student records" summary={`${rows.length} of ${students.length} students`}>
        <div className="student-tools">
          <label className="sample-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              aria-label="Search sample students"
              placeholder="Search students"
              maxLength={60}
            />
          </label>
          <Select
            label="Filter by class"
            options={['All classes', 'Class 11', 'Class 12']}
            value={group}
            change={setGroup}
          />
        </div>
      </PanelTitle>
      <Table kind="students" cols={['Student', 'Class & subject', 'Attendance', 'Fee status', 'Profile']}>
        {rows.map((s) => (
          <tr key={s.id}>
            <th scope="row">
              <button className="name-link" onClick={() => show(s)}>
                <Name s={s} />
              </button>
            </th>
            <td className="course-cell">
              {s.batch}
              <small>{s.course}</small>
            </td>
            <td className="attend-cell">
              <span className="percent-line">
                <span className="percent-fill" style={{ width: percent(s.attended) }} />
              </span>
              {percent(s.attended)}
            </td>
            <td>
              <StatusBadge paid={s.paid} />
            </td>
            <td>
              <button className="icon-btn" aria-label={`View profile for ${s.name}`} onClick={() => show(s)}>
                <ChevronRight size={17} />
              </button>
            </td>
          </tr>
        ))}
      </Table>
      {!rows.length && (
        <div className="tour-empty">
          <Search size={26} />
          <p>No sample students match this search.</p>
          <button
            className="text-link"
            onClick={() => {
              setQuery('')
              setGroup('All classes')
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {person && (
        <Dialog
          className="student-popover"
          label="Sample profile"
          title={person.name}
          onClose={() => show(null)}
        >
          <div className="profile-main">
            <Avatar photo={person.photo} name={person.name} size={60} />
            <div>
              <strong>
                {person.batch} · {person.course}
              </strong>
              <small>{person.id}</small>
            </div>
          </div>
          <dl>
            <div>
              <dt>Attendance · 4–8 May</dt>
              <dd>{percent(person.attended)}</dd>
            </div>
            <div>
              <dt>May fees</dt>
              <dd>
                {rupees(person.amount)} <StatusBadge paid={person.paid} />
              </dd>
            </div>
          </dl>
          <div className="mini-week">
            {person.attended.map((v, i) => (
              <div key={i}>
                {days[i]}
                <span aria-label={v ? 'Present' : 'Absent'} role="img" className={v ? 'present' : 'absent'}>
                  {v ? <Check size={18} /> : <X size={18} />}
                </span>
              </div>
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}
function AttendanceScreen({
  students,
  change,
}: {
  students: Student[]
  change: (id: string, d: number, value: boolean) => void
}) {
  const [day, setDay] = useState(4)
  const count = presentCount(students, day)
  return (
    <>
      <PanelTitle title="Attendance" summary={`${count} present · ${students.length - count} absent`}>
        <Select
          label="Attendance day"
          options={days.map((d, i) => `${d}, ${4 + i} May 2026`)}
          value={`${days[day]}, ${4 + day} May 2026`}
          change={(v) => setDay(days.indexOf(v.split(',')[0]))}
        />
      </PanelTitle>
      <Table kind="attendance" cols={['Student', 'Class', 'This week', 'Mark attendance']}>
        {students.map((s) => (
          <tr key={s.id}>
            <th scope="row">
              <Name s={s} />
            </th>
            <td>{s.batch}</td>
            <td>{percent(s.attended)}</td>
            <td>
              <div className="mark-pair">
                {[true, false].map((p) => (
                  <button
                    key={String(p)}
                    className={p ? 'yes' : 'no'}
                    aria-pressed={s.attended[day] === p}
                    aria-label={`Mark ${s.name} ${p ? 'present' : 'absent'}`}
                    onClick={() => change(s.id, day, p)}
                  >
                    {p ? <Check size={15} /> : <X size={15} />}
                    <span>{p ? 'Present' : 'Absent'}</span>
                  </button>
                ))}
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </>
  )
}
function FeeScreen({ students, toggle }: { students: Student[]; toggle: (id: string) => void }) {
  const [filter, setFilter] = useState('All payments')
  const rows = students.filter((s) => filter === 'All payments' || (s.paid ? 'Paid' : 'Due') === filter)
  return (
    <>
      <PanelTitle
        title="Fee management"
        summary={`${rupees(paidValue(students))} collected · ${rupees(sum(students) - paidValue(students))} due`}
      >
        <Select
          label="Filter fee status"
          options={['All payments', 'Due', 'Paid']}
          value={filter}
          change={setFilter}
        />
      </PanelTitle>
      <Table kind="fees" cols={['Student', 'Month', 'Fee', 'Status', 'Demo action']}>
        {rows.map((s) => (
          <tr key={s.id}>
            <th scope="row">
              <Name s={s} />
            </th>
            <td>May 2026</td>
            <td className="sample-money">{rupees(s.amount)}</td>
            <td>
              <StatusBadge paid={s.paid} />
            </td>
            <td>
              <button
                className="row-btn"
                aria-label={`Mark ${s.name} as ${s.paid ? 'due' : 'paid'}`}
                onClick={() => toggle(s.id)}
              >
                {s.paid ? 'Mark due' : 'Mark paid'}
              </button>
            </td>
          </tr>
        ))}
      </Table>
      {!rows.length && (
        <div className="tour-empty">
          <Wallet size={28} />
          <p>No fees with this status.</p>
          <button className="text-link" onClick={() => setFilter('All payments')}>
            Show all fees
          </button>
        </div>
      )}
    </>
  )
}
function ReminderScreen({ students, openFees }: { students: Student[]; openFees: () => void }) {
  const [id, setId] = useState('')
  const due = students.filter((s) => !s.paid)
  const pick = due.find((s) => s.id === id) || due[0]
  return (
    <>
      <PanelTitle
        title="Fee reminders"
        summary="Choose a student to preview their fee reminder. No messages are sent."
      />
      {pick ? (
        <div className="reminder-layout">
          <div className="reminder-list">
            {due.map((s) => (
              <button aria-pressed={s.id === pick.id} key={s.id} onClick={() => setId(s.id)}>
                <Name s={s} />
                <span>{rupees(s.amount)}</span>
              </button>
            ))}
          </div>
          <div className="sample-notice" aria-live="polite">
            <span className="bell-glyph">
              <Bell size={23} />
            </span>
            <strong>Reminder preview</strong>
            <p>
              Hi {pick.name.split(' ')[0]}, your May {pick.course} fee of <b>{rupees(pick.amount)}</b> is due.
              Please contact the institute if you’ve already paid.
            </p>
            <small>Demonstration only</small>
          </div>
        </div>
      ) : (
        <div className="tour-empty">
          <CircleCheck size={28} />
          <p>All sample fees are paid. Mark one as due to preview reminders.</p>
          <button className="text-link" onClick={openFees}>
            Open fees <ArrowRight size={17} />
          </button>
        </div>
      )}
    </>
  )
}
function AdmissionsScreen({
  items,
  move,
}: {
  items: Enquiry[]
  move: (index: number, status: string) => void
}) {
  return (
    <>
      <PanelTitle
        title="Admission enquiries"
        summary={`${items.filter((i) => i.status === 'New').length} new · ${items.filter((i) => i.status === 'Follow-up').length} for follow-up · ${items.filter((i) => i.status === 'Admitted').length} admitted`}
      />
      <Table kind="admissions" cols={['Enquiry', 'Received', 'Stage']}>
        {items.map((e, i) => (
          <tr key={e.name}>
            <th scope="row">
              <Name s={e} />
            </th>
            <td>{e.date} 2026</td>
            <td>
              <Select
                label={`Stage for ${e.name}`}
                options={enquiryStages}
                value={e.status}
                change={(status) => move(i, status)}
              />
            </td>
          </tr>
        ))}
      </Table>
    </>
  )
}
function ReportScreen({ students, items }: { students: Student[]; items: Enquiry[] }) {
  const paid = paidValue(students)
  const total = sum(students)
  const series = days.map((_, d) => Math.round((presentCount(students, d) / students.length) * 100))
  return (
    <>
      <PanelTitle
        title="Reports & analytics"
        summary="May 2026 · Changes in the other tabs update this report."
      />
      <div className="report-grid">
        <div>
          <div className="report-label">
            <Wallet size={16} /> Fees collected
          </div>
          <strong>{rupees(paid)}</strong>
          <span className="report-track">
            <i style={{ width: `${(paid / total) * 100}%` }} />
          </span>
          <small>{rupees(total - paid)} outstanding</small>
        </div>
        <div>
          <div className="report-label">
            <UserRoundPlus size={16} /> Admissions
          </div>
          <strong>
            {items.filter((i) => i.status === 'Admitted').length} <small>of {items.length} enquiries</small>
          </strong>
          <span className="report-track">
            <i
              style={{
                width: `${(items.filter((i) => i.status === 'Admitted').length / items.length) * 100}%`,
              }}
            />
          </span>
          <small>{items.filter((i) => i.status === 'Follow-up').length} marked for follow-up</small>
        </div>
        <div>
          <div className="report-label">
            <ChartNoAxesColumn size={16} /> Daily attendance · 4–8 May
          </div>
          <div className="report-bars">
            {series.map((point, i) => (
              <div key={i}>
                <div style={{ height: `${point}%` }}>
                  <b>{point}%</b>
                </div>
                <span>{days[i]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
const tips: Record<ModuleId, string> = {
  students: 'Select a student to view their profile.',
  attendance: 'Change a day or mark a student present or absent.',
  fees: 'Mark a fee as paid to update reminders and reports.',
  reminders: 'Previews use the current outstanding balances.',
  admissions: 'Change the stage to update the admissions report.',
  reports: 'Try changing a payment, then return to this report.',
}
export function Tour({
  active,
  onChange,
  title,
  brand,
}: {
  active: ModuleId
  onChange: (id: ModuleId) => void
  title: string
  brand: Brand
}) {
  const [students, setStudents] = useState(samples)
  const [items, setItems] = useState(exampleEnquiries)
  const [reset, setReset] = useState(0)
  const [alert, setAlert] = useState('')
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  function choose(id: ModuleId) {
    onChange(id)
    setAlert('')
    track('tour')
  }
  function navigate(e: KeyboardEvent, index: number) {
    const n = modules.length
    const pos = (
      {
        ArrowDown: (index + 1) % n,
        ArrowRight: (index + 1) % n,
        ArrowUp: (index + n - 1) % n,
        ArrowLeft: (index + n - 1) % n,
        Home: 0,
        End: n - 1,
      } as Record<string, number>
    )[e.key]
    if (pos != null) {
      e.preventDefault()
      choose(modules[pos])
      refs.current[pos]?.focus()
    }
  }
  function restart() {
    setStudents(samples)
    setItems(exampleEnquiries)
    setReset((n) => n + 1)
    setAlert('Sample data reset.')
    window.setTimeout(() => setAlert(''), 2600)
  }
  return (
    <section className="tour dark" id="software" aria-label="Interactive software tour">
      <div className="wrap">
        <Heading
          label="Interactive product tour"
          title={title}
          subtitle="Explore the screens with sample data. Changes stay on this page and reset when you reload."
        />
        <div className="demo-window" data-enter>
          <div className="demo-top">
            <div className="demo-brand">
              <img src={brand.logo || '/mark.svg'} width="27" height="27" alt="" />
              {brand.name}
            </div>
            <span className="demo-code">Demo data</span>
            <button className="reset-tour" onClick={restart}>
              <RotateCcw size={15} />
              Reset<span> tour</span>
            </button>
          </div>
          <div className="demo-inside">
            <div className="demo-tabs" role="tablist" aria-label="Software screens">
              {modules.map((key, i) => {
                const Icon = featureIcons[i]
                return (
                  <button
                    id={'tab-' + key}
                    ref={(el) => {
                      refs.current[i] = el
                    }}
                    role="tab"
                    type="button"
                    key={key}
                    onKeyDown={(e) => navigate(e, i)}
                    aria-controls="tour-panel"
                    aria-selected={active === key}
                    tabIndex={active === key ? 0 : -1}
                    onClick={() => choose(key)}
                  >
                    <Icon size={18} />
                    {moduleNames[i]}
                  </button>
                )
              })}
            </div>
            <div
              className="demo-content"
              role="tabpanel"
              id="tour-panel"
              tabIndex={0}
              aria-labelledby={'tab-' + active}
            >
              <div className="demo-view" key={active + reset}>
                {active === 'students' && <StudentScreen students={students} />}
                {active === 'attendance' && (
                  <AttendanceScreen
                    students={students}
                    change={(id, day, value) =>
                      setStudents((prev) =>
                        prev.map((s) =>
                          s.id === id
                            ? { ...s, attended: s.attended.map((v, i) => (i === day ? value : v)) }
                            : s,
                        ),
                      )
                    }
                  />
                )}
                {active === 'fees' && (
                  <FeeScreen
                    students={students}
                    toggle={(id) =>
                      setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, paid: !s.paid } : s)))
                    }
                  />
                )}
                {active === 'reminders' && (
                  <ReminderScreen students={students} openFees={() => choose('fees')} />
                )}
                {active === 'admissions' && (
                  <AdmissionsScreen
                    items={items}
                    move={(index, status) =>
                      setItems((prev) => prev.map((v, i) => (index === i ? { ...v, status } : v)))
                    }
                  />
                )}
                {active === 'reports' && <ReportScreen students={students} items={items} />}
              </div>
              <div className="demo-tip" role="status">
                <Info size={16} />
                {alert || tips[active]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
