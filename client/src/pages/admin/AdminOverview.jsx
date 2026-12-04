import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, UserPlus, Users, FilePlus } from 'lucide-react'
import { api } from '../../lib/api'
import { fullDate, relativeDate } from '../../lib/format'

const Card = ({ label, value, sub, icon: Icon, tone }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-start justify-between">
      <p className="text-sm text-slate-500">{label}</p>
      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
        <Icon size={16} />
      </span>
    </div>
    <p className="mt-2 text-3xl font-semibold">{value}</p>
    <p className="mt-1 text-sm text-slate-500">{sub}</p>
  </div>
)

export default function AdminOverview() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/admin/stats')
      .then(setData)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
  if (!data) return <p className="text-sm text-slate-500">Loading…</p>

  return (
    <div className="mx-auto max-w-6xl">
      <h2 className="text-2xl font-semibold">Overview</h2>
      <p className="mt-1 text-sm text-slate-500">A snapshot of users and notes across the application.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card label="Total users" value={data.totalUsers} sub="Registered accounts" icon={Users} tone="bg-blue-50 text-blue-600" />
        <Card label="Total notes" value={data.totalNotes} sub="Across all users" icon={FileText} tone="bg-violet-50 text-violet-600" />
        <Card label="New users" value={data.newUsers} sub="In the last 7 days" icon={UserPlus} tone="bg-green-50 text-green-600" />
        <Card label="New notes" value={data.newNotes} sub="In the last 7 days" icon={FilePlus} tone="bg-amber-50 text-amber-600" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between px-5 py-4">
            <h3 className="font-semibold">Recent users</h3>
            <Link to="/admin/users" className="text-sm font-medium text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <ul>
            {data.recentUsers.map((u) => (
              <li key={u._id} className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.email}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-500">{fullDate(u.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between px-5 py-4">
            <h3 className="font-semibold">Recent notes</h3>
            <Link to="/admin/notes" className="text-sm font-medium text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <ul>
            {data.recentNotes.length === 0 && <li className="border-t border-slate-100 px-5 py-6 text-sm text-slate-500">No notes yet.</li>}
            {data.recentNotes.map((n) => (
              <li key={n._id} className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{n.title}</p>
                  <p className="truncate text-xs text-slate-500">by {n.user ? n.user.name : 'deleted user'}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-500">{relativeDate(n.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
