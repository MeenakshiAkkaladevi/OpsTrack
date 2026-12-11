import { ArrowUpRight, Inbox } from 'lucide-react'
import { useEffect, useRef } from 'react'

export const panel = 'rounded-xl border border-line bg-white shadow-[0_1px_2px_#00000005]'
export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-bonfire px-4 font-bold text-white transition-colors hover:bg-embers disabled:opacity-60'
export const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3.5 font-semibold text-ink transition-colors hover:bg-neutral-50 disabled:opacity-60'
export const input = 'min-h-11 w-full rounded-lg border border-[#d6d6d6] bg-white px-3 text-ink placeholder:text-muted'
export const statusColors = { Open: '#DA1A32', 'In Progress': '#A00C30', Resolved: '#242424' }
export const priorityList = ['Critical', 'High', 'Medium', 'Low']
export const statusList = Object.keys(statusColors)
export const formatDate = (date, options = { month: 'short', day: 'numeric' }) => date && Number.isFinite(new Date(date).getTime()) ? new Intl.DateTimeFormat('en', options).format(new Date(date)) : '—'
export const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '?'

export function Avatar({ name, className = 'bg-[#f8e6eb] text-embers' }) {
  return <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${className}`}>{initials(name)}</span>
}

export function Pill({ value, status = false }) {
  const colors = status
    ? { Open: 'bg-[#fff0f2] text-embers', 'In Progress': 'bg-[#f8e8ee] text-[#810823]', Resolved: 'bg-[#f0f0f0] text-[#333]' }
    : { Critical: 'bg-[#ffe9ed] text-embers', High: 'bg-[#f8e8ee] text-[#810823]', Medium: 'bg-[#f1f1f1] text-[#454545]', Low: 'bg-[#f5f5f5] text-[#535353]' }
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${colors[value] || 'bg-neutral-100 text-muted'}`}><span className="size-1.5 rounded-full bg-current" />{value}</span>
}

export function Empty({ title = 'No incidents found', description = 'Try changing your filters or report a new incident.' }) {
  return <div className="grid justify-items-center gap-2 px-5 py-10 text-center"><span className="mb-1 grid size-11 place-items-center rounded-xl bg-[#fff0f2] text-embers"><Inbox size={20} /></span><strong>{title}</strong><p className="text-muted">{description}</p></div>
}

export function IncidentTable({ rows, open }) {
  if (!rows.length) return <Empty />
  return <table className="w-full text-left"><thead className="hidden border-y border-line bg-[#fafafa] text-muted md:table-header-group"><tr>
    {['Incident', 'Priority', 'Status', 'Assigned to', 'Reported', ''].map((name, i) => <th key={i} scope="col" className={`${i === 0 ? 'pl-5' : ''} px-3 py-3 font-semibold`}>{name || <span className="sr-only">Details</span>}</th>)}
  </tr></thead><tbody className="block divide-y divide-line md:table-row-group">{rows.map((row) => <tr key={row.id} className="grid grid-cols-[1fr_auto] items-center gap-x-2 px-4 py-2 transition-colors hover:bg-[#fdf8f9] md:table-row md:p-0">
    <td className="col-span-2 py-1 md:py-2 md:pl-5"><button onClick={() => open(row.id)} className="min-h-11 text-left"><span className="block font-bold">{row.title}</span><span className="text-muted">{row.ref}{row.category ? ` · ${row.category}` : ''}</span></button></td>
    <td className="py-1 md:px-3"><Pill value={row.priority} /></td>
    <td className="py-1 md:px-3"><Pill value={row.status} status /></td>
    <td className="py-1 md:px-3">{row.assignee ? <span className="flex items-center gap-2"><Avatar name={row.assignee} /><span>{row.assignee}</span></span> : <span className="text-muted">Unassigned</span>}</td>
    <td className="py-1 text-muted md:px-3">{formatDate(row.createdAt)}</td>
    <td className="hidden px-2 md:table-cell"><button aria-label={`Open ${row.ref}`} onClick={() => open(row.id)} className="grid size-11 place-items-center rounded-lg text-muted hover:bg-neutral-100"><ArrowUpRight size={17} /></button></td>
  </tr>)}</tbody></table>
}

export function Field({ label, children }) {
  return <label className="grid gap-2 font-semibold">{label}{children}</label>
}

export function Modal({ title, children, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} onCancel={(event) => { event.preventDefault(); onClose() }} aria-labelledby="dialog-title" className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-xl border border-line bg-white p-5 text-ink shadow-xl backdrop:bg-black/50">
    <div className="mb-4 flex items-center justify-between gap-4"><h2 id="dialog-title" className="font-display text-xl font-extrabold">{title}</h2><button className={secondary} onClick={onClose}>Close</button></div>{children}
  </dialog>
}
