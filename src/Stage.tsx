import { useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  Bell,
  CalendarCheck,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  LayoutGrid,
  Settings2,
  UserPlus,
  UsersRound,
  Wallet,
} from 'lucide-react'
import { noMotion } from './shared'
import type { Brand } from './types'

const ink = '#f9fbff'
const dim = '#a9b9dc'
const series = `M146 246 C155 243 160 241 165 233 S177 221 185 223 S199 231 209 225 S225 199 235 199 S251 208 263 199 S284 176 295 183 S310 208 325 204 S343 190 354 190 S369 194 379 183 S396 160 406 158 S422 161 434 171 S450 183 461 177 S481 157 490 153 S502 156 515 137`

function Chart() {
  return (
    <g>
      <defs>
        <linearGradient id="stroke" x1="146" x2="515" y1="237" y2="149" gradientUnits="userSpaceOnUse">
          <stop stopColor="#27a4ff" />
          <stop offset=".37" stopColor="#3977ff" />
          <stop offset=".72" stopColor="#7964ff" />
          <stop offset="1" stopColor="#bc84ff" />
        </linearGradient>
        <linearGradient id="under-chart" x1="0" y1="153" x2="0" y2="264" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7155ff" stopOpacity=".49" />
          <stop offset=".56" stopColor="#4468fe" stopOpacity=".23" />
          <stop offset="1" stopColor="#3484ff" stopOpacity="0" />
        </linearGradient>
        <filter id="chart-blur" filterUnits="userSpaceOnUse" x="73" y="66" width="460" height="229">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <linearGradient id="chart-card" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#1c2a4b" stopOpacity=".87" />
          <stop offset="1" stopColor="#141e3a" stopOpacity=".54" />
        </linearGradient>
      </defs>
      <rect
        x="82"
        y="67"
        width="450"
        height="228"
        rx="15"
        fill="url(#chart-card)"
        stroke="#91acf2"
        strokeOpacity=".19"
      />
      <text x="104" y="97" fontSize="15.5" fill="#dfe9ff" fontWeight="520">
        Fee Collection
      </text>
      <text x="103" y="131" fontSize="28.5" letterSpacing="-.95" fill={ink} fontWeight="640">
        ₹2,48,500
      </text>
      <rect x="254" y="111" width="70" height="22" rx="7" fill="#20ebb0" fillOpacity=".13" />
      <ArrowUpRight x={260} y={114} size={15} strokeWidth={2.5} color="#3ee4be" />
      <text x="277" y="127" fontSize="12.5" fill="#4be7c2" fontWeight="580">
        18.6%
      </text>
      <rect
        x="383"
        y="85"
        width="129"
        height="29"
        rx="8"
        stroke="#64769f"
        strokeOpacity=".4"
        fill="#273657"
        fillOpacity=".51"
      />
      <text x="396" y="104" fontSize="12.4" fill="#dce6ff" fontWeight="470">
        Last 6 months
      </text>
      <ChevronDown x={490} y={92} size={15} color={dim} />
      {['₹3L', '₹2L', '₹1L', '0'].map((n, i) => (
        <g key={n}>
          <path
            d={`M146 ${153 + i * 34.8}h369`}
            stroke="#7e9ada"
            opacity=".2"
            strokeDasharray={i === 3 ? '0' : '3 4'}
          />
          <text className="chart-axis" x="104" y={157 + i * 34.8} fill={dim} fontSize="11.5">
            {n}
          </text>
        </g>
      ))}
      <path d={series + 'L515 259H146Z'} fill="url(#under-chart)" />
      <path
        d={series}
        fill="none"
        filter="url(#chart-blur)"
        stroke="url(#stroke)"
        strokeWidth="5.5"
        strokeOpacity=".6"
      />
      <path
        d={series}
        className="plot-line"
        pathLength={1}
        stroke="url(#stroke)"
        strokeLinecap="round"
        strokeWidth="3"
        fill="none"
      />
      <path d="M406 158V258" stroke="#948eff" opacity=".75" strokeDasharray="3 4" />
      <circle cx="406" cy="158" r="12" fill="#9d8bff" opacity=".22" />
      <circle cx="406" cy="158" r="5.4" fill="#896aff" stroke="#fff" strokeWidth="2.2" />
      {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((n, i) => (
        <text
          className="chart-axis"
          key={n}
          x={148 + 71 * i}
          y="278"
          fontSize="11.8"
          textAnchor="middle"
          fill={dim}
        >
          {n}
        </text>
      ))}
    </g>
  )
}
function Interface({ brand }: { brand: Brand }) {
  const icons = [LayoutGrid, UsersRound, CalendarCheck, Wallet, Bell, ChartNoAxesCombined, Settings2]
  return (
    <svg viewBox="0 0 555 422" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="nav-tile" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#499aff" />
          <stop offset="1" stopColor="#304cf9" />
        </linearGradient>
        <linearGradient id="spikes" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#7853ff" />
          <stop offset="1" stopColor="#b477ff" />
        </linearGradient>
      </defs>
      <path d="M60 0V422" stroke="#aec6ff" strokeOpacity=".14" />
      <image x="14" y="18" href={brand.logo || '/mark.svg'} width="32" height="32" />
      {icons.map((Icon, i) => (
        <g key={i} transform={`translate(10 ${70 + i * 47 + (i === 6 ? 21 : 0)})`}>
          {i === 0 && <rect width="40" height="40" x="0" y="0" rx="11" fill="url(#nav-tile)" />}
          <Icon x={10} y={10} size={20} color={i === 0 ? ink : '#8198c9'} strokeWidth={i === 0 ? 2 : 1.8} />
        </g>
      ))}
      <text x="83" y="43" fill={ink} fontSize="23.5" letterSpacing="-.8" fontWeight="620">
        Dashboard
      </text>
      <rect
        x="222"
        y="22"
        width="84"
        height="24"
        rx="12"
        stroke="#7389b8"
        strokeOpacity=".34"
        fill="#9caeff"
        fillOpacity=".04"
      />
      <text x="264" y="38.6" fontSize="12" fill="#b9caef" textAnchor="middle" fontWeight="450">
        Demo data
      </text>
      <Chart />
      <rect
        x="82"
        y="311"
        width="218"
        height="90"
        rx="15"
        fill="url(#chart-card)"
        stroke="#91acf2"
        strokeOpacity=".19"
      />
      <rect
        x="314"
        y="311"
        width="218"
        height="90"
        rx="15"
        fill="url(#chart-card)"
        stroke="#91acf2"
        strokeOpacity=".19"
      />
      <UserPlus x={139} y={329} color="#b194ff" size={18} />
      <text x="166" y="344" fontSize="14.4" fill="#d5dfff" fontWeight="510">
        New Enquiries
      </text>
      <text x="138" y="381" fontSize="25" fill={ink} fontWeight="610">
        28
      </text>
      <path
        d="M191 378l9-8 7 2 9-8 10 3 13-11 8 3 9-6 8 2 12-9"
        stroke="url(#spikes)"
        strokeLinejoin="round"
        opacity=".97"
        strokeWidth="2.5"
      />
      <Bell x={332} y={329} size={18} color="#78baff" />
      <text x="358" y="344" fontSize="14.4" fill="#d5dfff" fontWeight="510">
        Fee Reminders
      </text>
      <text x="333" y="381" fontSize="25" fill={ink} fontWeight="610">
        16
      </text>
      <g fill="#6495ff">
        {[12, 18, 15, 23, 18, 23, 27, 30, 26, 33].map((v, i) => (
          <rect
            key={i}
            x={407 + i * 10}
            y={381 - v}
            width="5.7"
            height={v}
            rx="2.8"
            fillOpacity={0.38 + i * 0.062}
          />
        ))}
      </g>
    </svg>
  )
}
function StudentTile() {
  return (
    <svg viewBox="0 0 205 133" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="usertile" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#518dff" />
          <stop offset="1" stopColor="#3a5de3" />
        </linearGradient>
      </defs>
      <rect x="17" y="17" width="38" height="38" rx="12" fill="url(#usertile)" />
      <UsersRound x={25} y={25} strokeWidth={2} size={22} color="white" />
      <text x="67" y="33" fontSize="15.5" fill="#d9e6ff" fontWeight="510">
        Total Students
      </text>
      <text x="66" y="66" fontSize="30" letterSpacing="-1" fill={ink} fontWeight="650">
        1,248
      </text>
      <g transform="translate(20 83)">
        {['b', 'a', 'c'].map((p, i) => (
          <g key={p} transform={`translate(${i * 25} 0)`}>
            <clipPath id={`student-${i}`}>
              <circle cx="16" cy="16" r="15.6" />
            </clipPath>
            <circle cx="16" cy="16" r="17.5" fill="#243356" />
            <image width="32" height="32" href={`/images/${p}.webp`} clipPath={`url(#student-${i})`} />
          </g>
        ))}
        <circle cx="91" cy="16" r="16.8" fill="#415387" stroke="#25375b" strokeWidth="2" />
        <path d="M85 16h12 M91 10v12" stroke="#e1ebff" strokeWidth="1.7" strokeLinecap="round" />
        <ArrowUpRight x={118} y={7} size={16} color="#42e8be" strokeWidth={2.5} />
        <text x="135" y="21" fontSize="13.5" fill="#52edc5" fontWeight="570">
          12%
        </text>
      </g>
    </svg>
  )
}
function AttendanceTile() {
  return (
    <svg viewBox="0 0 216 112" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ring" x1=".15" y1=".01" x2=".8" y2=".92">
          <stop stopColor="#5af2fa" />
          <stop offset=".45" stopColor="#3090ff" />
          <stop offset="1" stopColor="#7655ff" />
        </linearGradient>
      </defs>
      <circle cx="57" cy="56" r="32.5" stroke="#8198cc" strokeWidth="8.5" opacity=".26" />
      <circle
        cx="57"
        cy="56"
        r="32.5"
        stroke="url(#ring)"
        strokeWidth="9"
        pathLength={100}
        strokeDasharray="91 9"
        strokeLinecap="round"
        style={{ transformOrigin: '57px 56px', transform: 'rotate(-87deg)' }}
      />
      <CalendarCheck x={45} y={44} size={24} color="#daeaff" />
      <text x="110" y="45" fontSize="15.5" fontWeight="500" fill="#e3ebff">
        Attendance
      </text>
      <text x="110" y="81" fill={ink} fontWeight="660" fontSize="31" letterSpacing="-1.2">
        94%
      </text>
    </svg>
  )
}
function PaidTile() {
  return (
    <svg viewBox="0 0 256 84" fill="none" aria-hidden="true">
      <circle cx="42" cy="42" r="24" fill="#1df8bc" opacity=".12" />
      <circle cx="42" cy="42" r="16" fill="#29dba6" />
      <Check x="31" y="31" size={22} color="#092e36" strokeWidth={2.8} />
      <text x="79" y="35.5" fontSize="16.5" letterSpacing="-.25" fill={ink} fontWeight="580">
        Payment received
      </text>
      <text x="79" y="59" fontSize="14.5" fontWeight="440" fill="#c0d0ee">
        ₹4,500 · Ananya Rao
      </text>
    </svg>
  )
}
export function Stage({ brand }: { brand: Brand }) {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (noMotion()) return
    const el = stage.current!
    const hero = el.closest('.hero') as HTMLElement
    let frame = 0,
      px = 0,
      py = 0,
      sx = 0,
      sy = 0,
      pScroll = 0,
      syScroll = 0
    let active = true
    const paint = () => {
      frame = 0
      sx += (px - sx) * 0.095
      sy += (py - sy) * 0.095
      syScroll += (pScroll - syScroll) * 0.13
      el.style.setProperty('--mouse-x', sx.toFixed(4))
      el.style.setProperty('--mouse-y', sy.toFixed(4))
      el.style.setProperty('--depth', syScroll.toFixed(4))
      if (
        active &&
        (Math.abs(px - sx) > 0.002 || Math.abs(py - sy) > 0.002 || Math.abs(pScroll - syScroll) > 0.003)
      )
        frame = requestAnimationFrame(paint)
    }
    const render = () => {
      if (!frame && active) frame = requestAnimationFrame(paint)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const box = el.getBoundingClientRect()
      px = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width) * 2 - 1))
      py = Math.max(-1, Math.min(1, ((e.clientY - box.top) / box.height) * 2 - 1))
      render()
    }
    const reset = () => {
      px = py = 0
      render()
    }
    const scroll = () => {
      if (!active) return
      pScroll = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight))
      render()
    }
    const watch = new IntersectionObserver(([e]) => {
      active = e.isIntersecting
      el.classList.toggle('paused', !active)
      if (active) scroll()
    })
    watch.observe(el)
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    window.addEventListener('scroll', scroll, { passive: true })
    scroll()
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      window.removeEventListener('scroll', scroll)
    }
  }, [])
  return (
    <div
      className="stage-wrap"
      role="img"
      aria-label="Three-dimensional illustration of a sample institute dashboard. Demonstration data: student count, attendance, fee collections, reminders and admission enquiries."
    >
      <div className="stage" ref={stage}>
        <div className="stage-space">
          <div className="dashboard panel3d">
            <Interface brand={brand} />
          </div>
          <div className="tile-outer pos-attendance">
            <div className="attendance-tile tile panel3d">
              <AttendanceTile />
            </div>
          </div>
          <div className="tile-outer pos-student">
            <div className="student-tile tile panel3d">
              <StudentTile />
            </div>
          </div>
          <div className="tile-outer pos-paid">
            <div className="paid-tile tile panel3d">
              <PaidTile />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
