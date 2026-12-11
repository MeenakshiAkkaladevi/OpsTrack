import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, CircleAlert, CircleCheck, Layers3, Timer, Zap } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Empty, IncidentTable, formatDate, panel, secondary, statusColors, statusList } from './Shared'

function startDay(now, offset) {
  const date = new Date(now)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + offset)
  return date.getTime()
}
const stamp = (date) => date ? new Date(date).getTime() : NaN
const scoped = (rows, start, end) => rows.filter((row) => stamp(row.createdAt) >= start && stamp(row.createdAt) < end)

function measures(rows) {
  const durations = rows.filter((row) => row.status === 'Resolved').map((row) => (stamp(row.resolvedDate) - stamp(row.createdAt)) / 3600000).filter((time) => Number.isFinite(time) && time >= 0)
  return [rows.length, ...statusList.map((status) => rows.filter((row) => row.status === status).length), rows.filter((row) => row.priority === 'Critical').length, durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : null]
}

const metricInfo = [
  ['Total incidents', Layers3, 'Reported in this period'],
  ['Open incidents', CircleAlert, 'Awaiting action'],
  ['In progress', Activity, 'Being investigated'],
  ['Resolved', CircleCheck, 'Closed in the workspace'],
  ['Critical incidents', Zap, 'Highest priority'],
  ['Avg. resolution time', Timer, 'From report to resolution'],
]

function Hero({ mode }) {
  return <section className="relative isolate flex min-h-[154px] items-center overflow-hidden rounded-xl bg-[#20070e] px-5 py-5 text-white sm:px-7">
    <svg className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-auto sm:block" viewBox="0 0 570 154" fill="none" aria-hidden="true">
      <defs><pattern id="hero-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#822338" strokeOpacity=".43" /></pattern></defs>
      <path d="M177 0H570V154H83Z" fill="url(#hero-grid)" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${102 + i * 18} 165C${199 + i * 13} 98 ${235 + i * 15} ${151 - i * 9} ${320 + i * 12} ${96 - i * 5}S${404 + i * 15} ${28 - i * 11} ${568 + i * 14} -23`} stroke={i === 4 ? '#da1a32' : '#79213a'} strokeOpacity={i === 4 ? '.9' : '.62'} />)}
      <circle cx="427" cy="78" r="52" stroke="#963346" strokeDasharray="3 5" /><circle cx="427" cy="78" r="39" stroke="#9b3b50" /><circle cx="427" cy="78" r="25" fill="#310b16" stroke="#da1a32" />
      <path d="M412 78h8l4-9 6 18 4-9h8" stroke="#ff6377" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="390" cy="40" r="3" fill="#ef4259" /><circle cx="467" cy="111" r="3" fill="#ef4259" /><circle cx="511" cy="45" r="2.5" fill="#ef4259" />
    </svg>
    <div>
      <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#773343] bg-[#35101c] px-2.5 py-1 text-xs font-bold tracking-[.13em] text-[#ffc4ce] uppercase"><span className="size-1.5 rounded-full bg-[#ff6279]" />{{ live: 'Live workspace', loading: 'Connecting', sample: 'Sample workspace', error: 'Connection unavailable' }[mode]}</div>
      <h2 className="font-display text-[25px] leading-tight font-extrabold tracking-[-.035em] sm:text-[30px]">Report. Track. Resolve.</h2>
      <p className="mt-2 max-w-96 text-[#f0cdd5]">A single workspace to manage incidents from first report to resolution.</p>
    </div>
  </section>
}

function Trend({ data, range, setRange, hasData }) {
  return <section className={`${panel} min-w-0 px-4 pt-4 pb-3 sm:px-5`}>
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
      <div><h2 className="font-display text-lg font-extrabold">Incident trends</h2><p className="mt-1 text-muted">Reported and resolved incidents over time</p></div>
      <label className="relative"><CalendarDays aria-hidden="true" size={16} className="pointer-events-none absolute top-3.5 left-3 text-muted" /><select aria-label="Dashboard date range" className={`${secondary} pl-9`} value={range} onChange={(event) => setRange(Number(event.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></label>
    </div>
    <div className="mb-2 flex flex-wrap gap-x-5 gap-y-1 font-medium text-muted"><span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-bonfire" />Reported</span><span className="flex items-center gap-2"><span className="w-4 border-t-2 border-dashed border-embers" />Resolved</span></div>
    {hasData ? <div className="h-[171px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, left: -17, right: 14, bottom: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="#ececec" strokeDasharray="4 4" />
          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#595959', fontSize: 12 }} minTickGap={23} tickMargin={8} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#595959', fontSize: 12 }} allowDecimals={false} tickCount={5} />
          <Tooltip contentStyle={{ borderRadius: 9, borderColor: '#e9e9e9' }} cursor={{ stroke: '#d5a8b1' }} />
          <Area name="Reported" type="monotone" dataKey="reported" stroke="#da1a32" strokeWidth={2.5} fill="#fff0f2" isAnimationActive={false} />
          <Area name="Resolved" type="monotone" dataKey="resolved" stroke="#a00c30" strokeWidth={2} strokeDasharray="5 4" fill="none" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div> : <Empty title="No activity in this period" description="Try selecting a wider date range." />}
  </section>
}

function Breakdown({ values }) {
  const data = statusList.map((name, index) => ({ name, value: values[index + 1], fill: statusColors[name] }))
  const classified = data.reduce((sum, x) => sum + x.value, 0)
  if (values[0] > classified) data.push({ name: 'Other', value: values[0] - classified, fill: '#a3a3a3' })
  return <section className={`${panel} min-w-0 px-4 pt-4 pb-3 sm:px-5`}>
    <h2 className="font-display text-lg font-extrabold">Status breakdown</h2><p className="mt-1 text-muted">Incidents by current status</p>
    <div className="relative mx-auto mt-1 h-[132px] w-[138px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart><Pie data={values[0] ? data.filter((entry) => entry.value) : [{ name: 'No incidents', value: 1, fill: '#eee' }]} dataKey="value" innerRadius={43} outerRadius={58} paddingAngle={values[0] ? 4 : 0} cornerRadius={3} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
          {(values[0] ? data.filter((entry) => entry.value) : [{ name: 'No incidents', fill: '#eee' }]).map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
        </Pie></PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid content-center justify-items-center"><strong className="font-display text-[25px] leading-none font-extrabold">{values[0]}</strong><span className="mt-1 text-xs text-muted">Incidents</span></div>
    </div>
    <ul className="space-y-1.5">{data.map(({ name, value, fill }) => <li key={name} className="grid grid-cols-[1fr_auto_44px] items-center gap-2"><span className="flex items-center gap-2 text-muted"><span className="size-2 rounded-full" style={{ backgroundColor: fill }} />{name}</span><strong>{value}</strong><span className="text-right text-muted">{values[0] ? Math.round(value / values[0] * 100) : 0}%</span></li>)}</ul>
  </section>
}

export default function Dashboard({ rows, mode, range, setRange, open, navigate }) {
  const now = new Date()
  const end = startDay(now, 1)
  const start = startDay(now, 1 - range)
  const current = scoped(rows, start, end)
  const values = measures(current)
  const previous = measures(scoped(rows, startDay(now, 1 - range * 2), start))
  const bucketCount = 7
  const data = Array.from({ length: bucketCount }, (_, i) => {
    const from = startDay(now, 1 - range + Math.floor(i * range / bucketCount))
    const to = startDay(now, 1 - range + Math.floor((i + 1) * range / bucketCount))
    return { date: formatDate(from), reported: scoped(rows, from, to).length, resolved: rows.filter((row) => stamp(row.resolvedDate) >= from && stamp(row.resolvedDate) < to).length }
  })
  const labels = [null, 'Open', 'In Progress', 'Resolved', null, null]
  return <div className="space-y-[18px]">
    <Hero mode={mode} />
    {mode === 'loading' ? <div className={`${panel} p-6`} role="status">Loading incidents from the API…</div> : mode !== 'error' && <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {metricInfo.map(([title, Icon, caption], i) => {
          const difference = i < 5 && previous[0] ? values[i] - previous[i] : 0
          const style = i === 4 ? 'bg-[#ffe9ed] text-embers' : 'bg-[#f6f3f4] text-[#242424]'
          return <button type="button" key={title} onClick={() => navigate('incidents', i === 5 ? 'Resolved' : labels[i], i === 4 ? 'Critical' : null, true)} className={`${panel} group flex min-w-0 flex-col items-start p-3.5 text-left transition-colors hover:border-[#d4a1ad]`}>
            <span className="flex w-full items-center justify-between gap-1"><span className={`grid size-8 place-items-center rounded-lg ${style}`}><Icon size={16} /></span>{difference ? <span className="flex items-center gap-0.5 text-xs font-bold text-embers" title="Change from previous period">{difference > 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(difference)}</span> : <ArrowUpRight size={15} className="text-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />}</span>
            <span className="mt-2.5 font-semibold text-muted">{title}</span><strong className="my-0.5 font-display text-[26px] leading-tight font-extrabold tracking-tight">{i === 5 ? (values[i] === null ? '—' : `${values[i].toFixed(1)}h`) : values[i]}</strong><span className="mt-1 text-muted">{caption}</span>
          </button>
        })}
      </div>
      <div className="grid gap-[18px] lg:grid-cols-[minmax(0,1.95fr)_minmax(255px,1fr)]"><Trend data={data} range={range} setRange={setRange} hasData={data.some((entry) => entry.reported || entry.resolved)} /><Breakdown values={values} /></div>
      <section className={panel}><div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5"><div><h2 className="font-display text-lg font-extrabold">Recent incidents</h2><p className="mt-1 text-muted">The latest reports across your workspace</p></div><button className={secondary} onClick={() => navigate('incidents')}>View all incidents <ArrowRight size={16} /></button></div><IncidentTable rows={rows.slice(0, 5)} open={open} /></section>
    </>}
  </div>
}
