import { Activity, Bell, CalendarDays, ChevronDown, ChevronRight, CircleHelp, ClipboardList, FilePlus2, History, LayoutDashboard, ListTodo, Menu, Plus, Radio, Search, UserRound, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Dashboard from './Dashboard'
import { createIncident, listIncidents, updateIncident } from './api'
import { sampleTeam } from './sample'
import { Avatar, Modal, formatDate, panel, primary, secondary } from './Shared'
import { AccountForm, ActivityLog, Details, IncidentList, Report, Team } from './Views'
import { getUser, logout } from './auth'

const groups = [
  ['Workspace', [['dashboard', 'Dashboard', LayoutDashboard], ['incidents', 'All Incidents', ClipboardList], ['report', 'Report Incident', FilePlus2], ['mine', 'My Incidents', ListTodo]]],
  ['Management', [['team', 'Team Management', UsersRound], ['activity', 'Activity Logs', History], ['profile', 'User Profile', UserRound]]],
]
const pages = {
  dashboard: ['Dashboard', 'Incident Dashboard', 'Monitor, manage, and resolve incidents across your organization.'],
  incidents: ['All Incidents', 'All Incidents', 'Search, filter, and manage incidents across your workspace.'],
  mine: ['My Incidents', 'My Incidents', 'Review incidents you reported or that are assigned to you.'],
  report: ['Report Incident', 'Report an Incident', 'Provide the details your team needs to investigate and respond.'],
  detail: ['Incident Details', 'Incident Details', 'Review the report and coordinate the response.'],
  team: ['Team Management', 'Team Management', 'Manage your sample team directory and engineer roles.'],
  activity: ['Activity Logs', 'Activity Logs', 'Review incident reports, resolutions, and updates from this session.'],
  profile: ['User Profile', 'User Profile', 'View your account details.'],
  login: ['Login', 'Log in', 'Sign in to your OpsTrack workspace.'],
  register: ['Register', 'Register', 'Create your OpsTrack account.'],
}

function getRoute() {
  const [view, ...rest] = window.location.hash.replace(/^#\/?/, '').split('/')
  let id = ''
  try { id = decodeURIComponent(rest.join('/')) } catch { /* malformed link */ }
  return { view: Object.hasOwn(pages, view) ? view : 'dashboard', id }
}

function Logo({ navigate }) {
  return <button onClick={() => navigate('dashboard')} className="flex min-h-12 items-center gap-3 rounded-lg text-left" aria-label="OpsTrack dashboard"><span className="grid size-10 place-items-center rounded-[11px] bg-bonfire text-white"><Activity size={24} strokeWidth={2.4} /></span><span><strong className="block font-display text-[21px] leading-6 font-extrabold tracking-[-.045em]">OpsTrack<span className="text-[#ff526a]">.</span></strong><span className="block text-xs font-medium tracking-wide text-[#b9b9b9]">Incident management</span></span></button>
}

function Navigation({ view, navigate, mobile = false }) {
  return <nav aria-label={mobile ? 'Mobile workspace' : 'Workspace'} className="grid gap-7">{groups.map(([name, links]) => <div key={name}><h2 className={`mb-2.5 px-3 text-xs font-bold tracking-[.16em] uppercase ${mobile ? 'text-muted' : 'text-[#aaa]'}`}>{name}</h2><ul className="grid gap-1">
    {links.map(([id, label, Icon]) => {
      const active = id === view || (id === 'incidents' && view === 'detail')
      return <li key={id}><button aria-current={active ? 'page' : undefined} onClick={() => navigate(id)} className={`relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-semibold transition-colors ${active ? (mobile ? 'bg-[#fff0f2] text-embers' : 'bg-[#340c17] text-white') : mobile ? 'text-ink hover:bg-neutral-100' : 'text-[#c1c1c1] hover:bg-[#1c1c1c] hover:text-white'}`}>
        {active && <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-r bg-bonfire" />}<Icon size={18} className={active && !mobile ? 'text-[#ff657a]' : ''} />{label}{active && <ChevronRight size={15} className="ml-auto" />}
      </button></li>
    })}
  </ul></div>)}</nav>
}

export default function Workspace() {
  const [route, setRoute] = useState(getRoute)
  const [live, setLive] = useState([])
  const [mode, setMode] = useState('loading')
  const [connectionError, setConnectionError] = useState('')
  const [profile, setProfile] = useState(getUser)
  const view = !profile ? (route.view === 'register' ? 'register' : 'login') : route.view
  const id = route.id
  const [team, setTeam] = useState(sampleTeam)
  const [logged, setLogged] = useState({ live: [], sample: [] })
  const [notice, setNotice] = useState('')
  const [range, setRange] = useState(30)
  const [periodFilter, setPeriodFilter] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [globalQuery, setGlobalQuery] = useState('')
  const [dialog, setDialog] = useState('')
  const searchRef = useRef(null)
  const mainRef = useRef(null)
  const previousView = useRef(view)
  const activeRequest = useRef(null)
  const connect = useCallback(async () => {
    activeRequest.current?.abort()
    const controller = new AbortController()
    activeRequest.current = controller
    setMode('loading'); setConnectionError('')
    try {
      const rows = await listIncidents(AbortSignal.any([controller.signal, AbortSignal.timeout(4500)]))
      if (!controller.signal.aborted) { setLive(rows); setMode('live') }
    } catch (error) {
      if (controller.signal.aborted) return
      setConnectionError(error.message)
      if (error.status === 401) {
        logout(); setProfile(null); setLive([]); setDialog(''); setLogged({ live: [], sample: [] });
        window.location.hash = '/login'; setRoute({ view: 'login', id: '' });
        return
      }
      setMode('error')
    }
  }, [])

  useEffect(() => {
    if (profile) connect()
    else { activeRequest.current?.abort(); setLive([]); setMode('loading') }
    return () => activeRequest.current?.abort()
  }, [connect, profile])
  useEffect(() => {
    const onHash = () => setRoute(getRoute())
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && searchRef.current?.getClientRects().length) {
        event.preventDefault()
        searchRef.current.focus()
      }
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey) }
  }, [])
  useEffect(() => {
    if (previousView.current !== view) { mainRef.current?.focus(); window.scrollTo(0, 0); previousView.current = view }
  }, [view])

  function navigate(next, pickedStatus, pickedPriority, period = false) {
    setQuery(''); setStatus(pickedStatus || ''); setPriority(pickedPriority || ''); setPeriodFilter(period); setDialog('')
    if (next === 'profile' && !profile) next = 'login'
    window.location.hash = `/${next}`
    setRoute({ view: next, id: '' })
  }
  function open(key) {
    window.location.hash = `/detail/${encodeURIComponent(key)}`
    setRoute({ view: 'detail', id: key })
  }

  const isSample = false
  const rows = useMemo(() => (mode === 'live' ? live : []).slice().sort((a, b) => (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0)), [live, mode])
  const events = useMemo(() => [
    ...logged[isSample ? 'sample' : 'live'],
    ...rows.flatMap((row) => [
      ...(row.createdAt ? [{ id: `created-${row.id}`, date: row.createdAt, label: `${row.ref} reported · ${row.title}` }] : []),
      ...(row.resolvedDate ? [{ id: `resolved-${row.id}`, date: row.resolvedDate, label: `${row.ref} resolved · ${row.title}` }] : []),
    ]),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)), [isSample, rows, logged])

  function log(label) {
    const source = isSample ? 'sample' : 'live'
    const entry = { id: crypto.randomUUID(), date: new Date().toISOString(), label }
    setLogged((items) => ({ ...items, [source]: [entry, ...items[source]] }))
  }
  async function refreshLive() {
    try { setLive(await listIncidents()) }
    catch { setNotice('Your change was sent, but the list could not refresh. Retry the API connection to see the latest data.') }
  }
  async function report(fields) {
    setNotice('')
    if (mode !== 'live') throw new Error('Connect to the incident API before reporting an incident.')
    await createIncident(fields)
    await refreshLive()
    navigate('incidents')
  }
  async function saveDetails(key, fields) {
    setNotice('')
    if (mode !== 'live') throw new Error('Connect to the incident API before saving changes.')
    await updateIncident(key, fields)
    await refreshLive()
    const row = rows.find((item) => item.id === key)
    log(`${row?.ref || key} updated · ${fields.status}`)
  }
  const mine = profile ? rows.filter((row) => [row.assignee, row.reporter].some((who) => [profile.email, profile.name].some((value) => value.toLowerCase() === String(who || '').toLowerCase()))) : []
  const beginning = new Date()
  beginning.setHours(0, 0, 0, 0)
  beginning.setDate(beginning.getDate() - range + 1)
  const ending = new Date()
  ending.setHours(24, 0, 0, 0)
  const filteredPeriodRows = periodFilter ? rows.filter((row) => new Date(row.createdAt) >= beginning && new Date(row.createdAt) < ending) : rows
  const [crumb, title, subtitle] = pages[view]
  const isAccount = ['login', 'register', 'profile'].includes(view)
  const connectionTitle = mode === 'live' ? 'API connected' : mode === 'loading' ? 'Connecting to API' : mode === 'sample' ? 'Sample data mode' : 'Connection error'

  if (!profile) return <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center gap-6 p-5">
    <div className="rounded-xl bg-black px-6 py-4 text-white"><Logo navigate={navigate} /></div>
    <div className="w-full max-w-lg">
      <AccountForm key={view} view={view} profile={null} save={setProfile} navigate={navigate} />
    </div>
  </div>

  return <div className="min-h-screen">
    <a href="#main-content" onClick={(event) => { event.preventDefault(); mainRef.current?.focus() }} className="sr-only z-[60] rounded-lg bg-white p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[242px] flex-col overflow-y-auto border-r border-[#202020] bg-black pt-6 text-white lg:flex">
      <div className="mb-9 px-5"><Logo navigate={navigate} /></div>
      <div className="px-3.5"><Navigation view={view} navigate={navigate} /></div>
      <div className="mt-auto p-3.5 pt-7">
        <button type="button" onClick={() => setDialog('connection')} className="mb-4 flex min-h-14 w-full items-center gap-2.5 rounded-lg border border-[#292929] bg-[#111] px-3 py-2 text-left hover:bg-[#1e1e1e]"><Radio size={18} className="shrink-0 text-[#ff6279]" /><span className="min-w-0"><strong className="block">{connectionTitle}</strong><span className="block text-[#b9b9b9]">{mode === 'live' ? 'Incident service' : 'Connection details'}</span></span><ChevronRight size={15} className="ml-auto shrink-0 text-[#b9b9b9]" /></button>
        <button onClick={() => setDialog('account')} className="flex min-h-14 w-full items-center gap-2.5 rounded-lg border-t border-[#292929] px-2 pt-2 text-left hover:bg-[#151515]"><Avatar name={profile?.name || 'Guest'} /><span className="min-w-0"><strong className="block truncate">{profile?.name || 'Guest'}</strong><span className="block truncate text-[#b9b9b9]">{profile?.role || 'Not signed in'}</span></span><ChevronDown size={16} className="ml-auto shrink-0 text-[#b9b9b9]" /></button>
      </div>
    </aside>
    <div className="min-w-0 lg:ml-[242px]">
      <header className="sticky top-0 z-20 flex min-h-[68px] items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-7 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5"><button className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-neutral-100 lg:hidden" aria-label="Open navigation" onClick={() => setDialog('menu')}><Menu size={22} /></button><span className="hidden items-center gap-2.5 text-muted sm:flex"><span className="grid size-7 place-items-center rounded-md border border-line"><LayoutDashboard size={15} /></span>Workspace<ChevronRight size={15} /></span><span className="truncate font-bold">{crumb}</span></div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
          <form className="relative hidden w-52 sm:block xl:w-64" onSubmit={(event) => { event.preventDefault(); navigate('incidents'); setQuery(globalQuery) }}><Search size={16} aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3 text-muted" /><input ref={searchRef} type="search" aria-label="Search all incidents" value={globalQuery} onChange={(event) => setGlobalQuery(event.target.value)} placeholder="Search incidents…" className="min-h-11 w-full rounded-lg border border-line bg-[#fafafa] pr-12 pl-9 placeholder:text-muted" /><kbd className="pointer-events-none absolute top-2.5 right-2 rounded border border-line bg-white px-1.5 py-0.5 text-xs text-muted">⌘ K</kbd></form>
          <button onClick={() => navigate('incidents')} aria-label="Search incidents" className="grid size-11 place-items-center rounded-lg hover:bg-neutral-100 sm:hidden"><Search size={19} /></button>
          <button onClick={() => setDialog('notifications')} aria-label="Recent activity notifications" className="relative grid size-11 place-items-center rounded-lg hover:bg-neutral-100"><Bell size={19} />{events.length > 0 && <span className="absolute top-2.5 right-2.5 size-2 rounded-full border-2 border-white bg-bonfire" />}</button>
          <div className="hidden h-6 w-px bg-line sm:block" /><button onClick={() => setDialog('account')} aria-label="Account menu" className="grid size-11 place-items-center rounded-lg hover:bg-neutral-100"><Avatar name={profile?.name || 'Guest'} /></button>
        </div>
      </header>
      <main id="main-content" ref={mainRef} tabIndex={-1} className="mx-auto max-w-[1600px] px-4 pt-6 pb-10 outline-none sm:px-7 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-1 text-xs font-bold tracking-[.16em] text-embers uppercase">{view === 'dashboard' ? 'Operations overview' : isAccount ? 'Account' : 'Incident operations'}</p><h1 className="font-display text-[28px] leading-tight font-extrabold tracking-[-.045em] sm:text-[34px]">{title}</h1><p className="mt-1.5 text-muted">{subtitle}</p></div>
          {['dashboard', 'incidents', 'mine'].includes(view) && <div className="flex flex-wrap gap-2.5">{view === 'dashboard' && <span className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-3 text-muted"><CalendarDays size={16} />{formatDate(new Date(), { month: 'short', day: 'numeric', year: 'numeric' })}</span>}<button onClick={() => navigate('report')} className={primary}><Plus size={18} />Report Incident</button></div>}
        </div>
        {notice && <p role="status" className="mb-4 rounded-lg border border-line bg-white p-3 text-embers">{notice}</p>}
        {mode === 'error' && !['incidents', 'mine'].includes(view) && <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e2b9c3] bg-[#fff0f2] p-3"><span className="text-embers" role="alert">{connectionError}</span><button onClick={connect} className={secondary}>Retry connection</button></div>}
        {mode === 'sample' && ['report', 'incidents', 'mine', 'detail'].includes(view) && <p className="mb-4 rounded-lg border border-[#ecd9df] bg-[#fff5f7] px-4 py-3 text-embers">Sample workspace · changes stay in this session and are not sent to the incident API.</p>}
        {view === 'dashboard' && <Dashboard rows={rows} mode={mode} range={range} setRange={setRange} open={open} navigate={navigate} />}
        {['incidents', 'mine'].includes(view) && <>{periodFilter && <div className="mb-3 flex items-center gap-3"><span>Showing the last {range} days</span><button className={secondary} onClick={() => setPeriodFilter(false)}>Show all dates</button></div>}<IncidentList key={view} rows={view === 'mine' ? mine : filteredPeriodRows} mode={mode} open={open} query={query} setQuery={setQuery} status={status} setStatus={setStatus} priority={priority} setPriority={setPriority} retry={connect} /></>}
        {view === 'report' && <Report submit={report} mode={mode} cancel={() => navigate('incidents')} />}
        {view === 'detail' && (mode === 'loading' ? <p role="status" className={`${panel} p-5`}>Loading incident…</p> : <Details key={`${mode}-${id}`} row={rows.find((row) => row.id === id)} team={team} sample={isSample} save={saveDetails} back={() => navigate('incidents')} />)}
        {view === 'team' && <Team members={team} add={(member) => setTeam((items) => [...items, member])} update={(email, role) => setTeam((items) => items.map((item) => item.email === email ? { ...item, role } : item))} />}
        {view === 'activity' && <section className={panel}><ActivityLog events={events} /></section>}
        {isAccount && <AccountForm key={view} view={view === 'profile' && !profile ? 'login' : view} profile={profile} save={setProfile} navigate={navigate} />}
      </main>
    </div>
    {dialog && <Modal title={{ notifications: 'Recent activity', menu: 'Workspace navigation', account: 'Your account', connection: 'Incident API connection' }[dialog]} onClose={() => setDialog('')}>
      {dialog === 'menu' && <><Navigation mobile view={view} navigate={navigate} /><button className={`${secondary} mt-4 w-full`} onClick={() => setDialog('connection')}><Radio size={17} />{connectionTitle}</button></>}
      {dialog === 'notifications' && <><ActivityLog events={events} preview /><button className={`${secondary} mt-3 w-full`} onClick={() => navigate('activity')}>View activity logs</button></>}
      {dialog === 'account' && <div className="grid gap-2">{profile && <button className={secondary} onClick={() => navigate('profile')}>User profile</button>}{profile && <button className={secondary} onClick={() => { logout(); activeRequest.current?.abort(); setLive([]); setLogged({ live: [], sample: [] }); setNotice(''); setProfile(null); navigate('login') }}>Logout</button>}</div>}
      {dialog === 'connection' && <div className="grid gap-3"><p className="flex items-center gap-2 font-bold"><CircleHelp size={18} />{connectionTitle}</p><p className="text-muted">{mode === 'live' ? 'Incident changes are sent to your existing API.' : 'The incident API is unavailable. Retry the connection to access your data.'}</p>{connectionError && <p className="text-embers">{connectionError}</p>}<button className={primary} disabled={mode === 'loading'} onClick={connect}>{mode === 'loading' ? 'Connecting…' : 'Retry connection'}</button></div>}
    </Modal>}
  </div>
}
