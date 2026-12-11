import { Activity, ArrowLeft, CircleAlert, Plus, Search, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { estimatePriority } from './sample'
import { Avatar, Empty, Field, IncidentTable, Pill, formatDate, input, panel, primary, priorityList, secondary, statusList } from './Shared'
import { loginUser, registerUser, saveSession } from './auth'

const textArea = `${input} min-h-28 resize-y py-3`
const severity = ['Low', 'Medium', 'High']
const categories = ['Server', 'Database', 'Network', 'API', 'Security', 'Other']
export function IncidentList({ rows, mode, open, query, setQuery, status, setStatus, priority, setPriority, retry }) {
  const [page, setPage] = useState(0)
  const term = query.trim().toLowerCase()
  const filtered = rows.filter((row) => (!term || [row.title, row.ref, row.category, row.assignee].some((part) => String(part || '').toLowerCase().includes(term))) && (!status || status === row.status) && (!priority || priority === row.priority))
  const pages = Math.max(Math.ceil(filtered.length / 10), 1)
  const current = Math.min(page, pages - 1)
  return <section className={panel}>
    <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
      <label className="relative min-w-0 flex-[1_1_220px]"><Search aria-hidden="true" size={17} className="absolute top-3.5 left-3 text-muted" /><input className={`${input} pl-9`} type="search" placeholder="Search incidents…" aria-label="Search incidents" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0) }} /></label>
      <select className={secondary} aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0) }}><option value="">All statuses</option>{statusList.map((item) => <option key={item}>{item}</option>)}</select>
      <select className={secondary} aria-label="Filter by priority" value={priority} onChange={(event) => { setPriority(event.target.value); setPage(0) }}><option value="">All priorities</option>{priorityList.map((item) => <option key={item}>{item}</option>)}</select>
      {(query || status || priority) && <button className={secondary} onClick={() => { setQuery(''); setStatus(''); setPriority(''); setPage(0) }}>Clear filters</button>}
    </div>
    {mode === 'loading' ? <p className="p-5" role="status">Loading incidents…</p> : mode === 'error' ? <div className="p-5"><p role="alert" className="mb-3 text-embers">The incident API could not be reached.</p><button className={secondary} onClick={retry}>Retry connection</button></div> : <>
      <IncidentTable rows={filtered.slice(current * 10, current * 10 + 10)} open={open} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-muted sm:px-5"><span>{filtered.length ? `${current * 10 + 1}–${Math.min((current + 1) * 10, filtered.length)} of ${filtered.length} incidents` : '0 incidents'}</span>
        {pages > 1 && <div className="flex gap-2"><button className={secondary} disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button><button className={secondary} disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}>Next</button></div>}
      </div>
    </>}
  </section>
}

export function Report({ submit, mode, cancel }) {
  const [impact, setImpact] = useState('Medium')
  const [urgency, setUrgency] = useState('Medium')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function save(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    fields.title = fields.title.trim()
    fields.description = fields.description.trim()
    if (!fields.title || !fields.description) return setError('Enter an incident title and description.')
    setPending(true); setError('')
    try { await submit(fields) } catch (e) { setError(e.message) } finally { setPending(false) }
  }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
    <form className={`${panel} grid gap-5 p-5 sm:p-6`} onSubmit={save}>
      <h2 className="font-display text-lg font-extrabold">Incident information</h2>
      <Field label="Incident title"><input required name="title" maxLength={150} placeholder="e.g. Payment gateway timeout" className={input} /></Field>
      <Field label="Affected service">
  <input
    required
    name="affectedService"
    maxLength={100}
    placeholder="e.g. Payment Gateway"
    className={input}
  />
</Field>

<Field label="Category">
  <select required name="category" defaultValue="" className={input}>
    <option value="" disabled>Select category</option>
    {categories.map((x) => <option key={x}>{x}</option>)}
  </select>
</Field>
      <Field label="Description"><textarea required name="description" maxLength={4000} placeholder="What happened, who is affected, and when did it start?" className={textArea} /></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Impact"><select name="impact" value={impact} onChange={(e) => setImpact(e.target.value)} className={input}>{severity.map((x) => <option key={x}>{x}</option>)}</select></Field><Field label="Urgency"><select name="urgency" value={urgency} onChange={(e) => setUrgency(e.target.value)} className={input}>{severity.map((x) => <option key={x}>{x}</option>)}</select></Field></div>
      {error && <p role="alert" className="text-embers">{error}</p>}
      <div className="flex flex-wrap gap-2"><button disabled={pending || mode === 'loading'} className={primary}><Plus size={17} />{pending ? 'Submitting…' : 'Submit incident'}</button><button type="button" onClick={cancel} className={secondary}>Cancel</button></div>
    </form>
    <aside className={`${panel} p-5`}><span className="mb-3 grid size-10 place-items-center rounded-lg bg-[#fff0f2] text-embers"><CircleAlert size={19} /></span><h2 className="font-display text-lg font-extrabold">Priority preview</h2><p className="my-3 text-muted">This estimate updates with impact and urgency. The server sets the official priority for live incidents.</p><div aria-live="polite"><Pill value={estimatePriority(impact, urgency)} /></div></aside>
  </div>
}

export function Details({ row, team, sample, save, back }) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState(null)
  if (!row) return <div className={panel}><Empty title="Incident unavailable" description="The incident may no longer be in this workspace." /><div className="pb-5 text-center"><button onClick={back} className={secondary}><ArrowLeft size={16} />Back to incidents</button></div></div>
  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setPending(true); setMessage(null)
    try { await save(row.id, fields); setMessage({ text: 'Changes saved.' }) } catch (e) { setMessage({ text: e.message, error: true }) } finally { setPending(false) }
  }
  const fullDate = { dateStyle: 'medium', timeStyle: 'short' }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(290px,.8fr)]">
    <section className={`${panel} p-5 sm:p-6`}><button onClick={back} className={secondary}><ArrowLeft size={16} />All incidents</button><div className="mt-5 flex flex-wrap items-center gap-2"><span className="font-bold text-muted">{row.ref}</span><Pill value={row.priority} /><Pill value={row.status} status /></div><h2 className="mt-3 font-display text-2xl font-extrabold break-words">{row.title}</h2><p className="mt-4 whitespace-pre-wrap break-words text-muted">{row.description || 'No description provided.'}</p>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5">{[['Service', row.affectedService || row.category], ['Reporter', row.reporter], ['Reported', formatDate(row.createdAt, fullDate)], ['Resolved', formatDate(row.resolvedDate, fullDate)]].map(([key, value]) => <div className="min-w-0" key={key}><dt className="text-muted">{key}</dt><dd className="mt-1 font-bold break-words">{value || '—'}</dd></div>)}</dl></section>
    <form className={`${panel} grid gap-4 p-5 sm:p-6`} onSubmit={submit}><h2 className="font-display text-lg font-extrabold">Manage incident</h2>
      <Field label="Assigned engineer">{sample ? <select name="assignedTo" className={input} defaultValue={row.assignee}><option value="">Unassigned</option>{[...new Set([row.assignee, ...team.map((member) => member.name)].filter(Boolean))].map((name) => <option key={name}>{name}</option>)}</select> : <input name="assignedTo" className={input} defaultValue={typeof row.assignedTo === 'object' ? row.assignedTo?._id || row.assignee : row.assignee} placeholder="Engineer identifier" />}</Field>
      <Field label="Status"><select name="status" className={input} defaultValue={row.status}>{[...new Set([...statusList, row.status])].map((status) => <option key={status}>{status}</option>)}</select></Field>
      <Field label="Resolution notes"><textarea className={textArea} name="resolutionNotes" maxLength={4000} defaultValue={row.resolutionNotes || ''} placeholder="Document the fix and any follow-up actions." /></Field>
      {message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'text-embers' : 'text-muted'}>{message.text}</p>}
      <button className={primary} disabled={pending}>{pending ? 'Saving…' : 'Save changes'}</button>
    </form>
  </div>
}

export function Team({ members, add, update }) {
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const roles = ['Operations Lead', 'Site Reliability Engineer', 'Platform Engineer', 'Support Engineer']
  return <section className={panel}>
    <div className="flex flex-wrap items-center justify-between gap-3 p-5"><div><h2 className="font-display text-lg font-extrabold">Team directory</h2><p className="text-muted">Sample directory · changes last for this session.</p></div><button className={primary} aria-expanded={showForm} onClick={() => { setShowForm(!showForm); setError('') }}><Plus size={17} />{showForm ? 'Cancel' : 'Add member'}</button></div>
    {showForm && <form className="grid gap-3 border-t border-line p-5 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const fields = Object.fromEntries(new FormData(event.currentTarget)); if (!fields.name.trim()) return setError('Enter a name.'); if (members.some((member) => member.email.toLowerCase() === fields.email.toLowerCase())) return setError('This email is already in the directory.'); add({ ...fields, name: fields.name.trim() }); setShowForm(false) }}>
      <Field label="Full name"><input name="name" required className={input} /></Field><Field label="Email"><input name="email" required type="email" className={input} /></Field><Field label="Role"><select name="role" className={input}>{roles.map((role) => <option key={role}>{role}</option>)}</select></Field><button className={`${primary} self-end sm:justify-self-start`}>Add to directory</button>{error && <p role="alert" className="text-embers">{error}</p>}
    </form>}
    <ul className="divide-y divide-line border-t border-line">{members.map((member) => <li key={member.email} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"><div className="flex min-w-0 items-center gap-3"><Avatar name={member.name} className={member.color} /><div className="min-w-0"><strong>{member.name}</strong><p className="break-all text-muted">{member.email}</p></div></div><select aria-label={`Role for ${member.name}`} className={`${secondary} max-w-full`} value={member.role} onChange={(event) => update(member.email, event.target.value)}>{roles.map((role) => <option key={role}>{role}</option>)}</select></li>)}</ul>
  </section>
}

export function ActivityLog({ events, preview = false }) {
  if (!events.length) return <Empty title="No recent activity" description="New reports and updates will appear here." />
  return <ul className="divide-y divide-line">{events.slice(0, preview ? 4 : 50).map((event, i) => <li key={`${event.id}-${i}`} className="flex items-start gap-3 p-4"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#fff0f2] text-embers"><Activity size={16} /></span><div><strong>{event.label}</strong><p className="mt-1 text-muted">{formatDate(event.date, { dateStyle: 'medium', timeStyle: 'short' })}</p></div></li>)}</ul>
}

export function AccountForm({ view, profile, save, navigate }) {
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const registering = view === 'register'
  const editing = view === 'profile'

  async function submit(event) {
    event.preventDefault()

    const fields = Object.fromEntries(
      new FormData(event.currentTarget)
    )

    setPending(true)
    setMessage('')

    try {
      const result = registering
        ? await registerUser(fields)
        : await loginUser(fields)

      saveSession(result)
      save(result.user)
      navigate('dashboard')

    } catch (error) {
      setMessage(error.message)
    } finally {
      setPending(false)
    }
  }

  if (editing && profile) {
    return (
      <section className={`${panel} grid max-w-lg gap-4 p-6`}>
        <Avatar name={profile.name} />

        <Field label="Full name">
          <input className={input} value={profile.name} readOnly />
        </Field>

        <Field label="Email">
          <input className={input} value={profile.email} readOnly />
        </Field>

        <Field label="Role">
          <input className={input} value={profile.role} readOnly />
        </Field>
      </section>
    )
  }

  return (
    <form
      className={`${panel} grid max-w-lg gap-4 p-6`}
      onSubmit={submit}
    >
      <span className="grid size-11 place-items-center rounded-lg bg-[#fff0f2] text-embers">
        <ShieldCheck size={21} />
      </span>

      <h2 className="text-xl font-bold">
        {registering ? 'Create your account' : 'Welcome back'}
      </h2>

      {registering && (
        <Field label="Full name">
          <input required name="name" className={input} />
        </Field>
      )}

      <Field label="Email">
        <input
          required
          name="email"
          type="email"
          className={input}
        />
      </Field>

      <Field label="Password">
        <input
          required
          name="password"
          type="password"
          minLength={8}
          className={input}
          autoComplete={registering ? 'new-password' : 'current-password'}
        />
      </Field>

      {message && (
        <p role="alert" className="text-embers">
          {message}
        </p>
      )}

      <button className={primary} disabled={pending}>
        {pending
          ? 'Please wait…'
          : registering
            ? 'Create account'
            : 'Login'}
      </button>

      <button
        type="button"
        className={secondary}
        onClick={() => navigate(registering ? 'login' : 'register')}
      >
        {registering
          ? 'Back to login'
          : 'Create a new account'}
      </button>
    </form>
  )
}