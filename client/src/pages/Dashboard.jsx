import { Link } from 'react-router-dom'
import { ArrowRight, Clock, FileText, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotes } from '../context/NotesContext'
import { greeting, relativeDate, todayLabel } from '../lib/format'
import { primaryBtn } from '../components/styles'

export default function Dashboard() {
  const { user } = useAuth()
  const { stats, openCreate, openEdit, openDelete } = useNotes()
  const firstName = user.name.split(' ')[0]

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{todayLabel()}</p>
          <h2 className="mt-1 text-2xl font-semibold">
            {greeting()}, {firstName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">Here’s what you’ve been working on lately.</p>
        </div>
        <button onClick={openCreate} className={primaryBtn}>
          <Plus size={16} /> Create new note
        </button>
      </div>

      {!stats ? (
        <p className="mt-10 text-sm text-slate-500">Loading…</p>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white lg:col-span-2">
            <div className="flex items-start justify-between px-5 py-4">
              <div>
                <h3 className="font-semibold">Recent notes</h3>
                <p className="text-sm text-slate-500">Your latest 5 notes, newest first</p>
              </div>
              {stats.total > 0 && (
                <Link to="/notes" className="text-sm font-medium text-blue-600 hover:underline">
                  View all
                </Link>
              )}
            </div>

            {stats.recent.length === 0 ? (
              <div className="flex flex-col items-center border-t border-slate-100 px-6 py-14 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <FileText size={20} />
                </span>
                <p className="mt-4 font-semibold">No notes yet</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Your recent notes will show up here. Start with a quick idea, a to-do or something you want to
                  remember.
                </p>
                <button onClick={openCreate} className={primaryBtn + ' mt-5'}>
                  <Plus size={16} /> Create your first note
                </button>
              </div>
            ) : (
              <ul>
                {stats.recent.map((n) => (
                  <li key={n._id} className="border-t border-slate-100 px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium">{n.title}</p>
                      <div className="flex shrink-0 items-center gap-3 text-slate-400">
                        <span className="text-xs text-slate-500">{relativeDate(n.createdAt)}</span>
                        <button onClick={() => openEdit(n)} className="hover:text-slate-700" aria-label="Edit note">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => openDelete(n)} className="hover:text-red-600" aria-label="Delete note">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    {n.description && <p className="mt-1 truncate text-sm text-slate-500">{n.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <p className="text-sm text-slate-500">Total notes</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <FileText size={16} />
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold">{stats.total}</p>
              <p className="mt-1 text-sm text-slate-500">Saved in your workspace</p>
              <Link to="/notes" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline">
                View all notes <ArrowRight size={14} />
              </Link>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <p className="text-sm text-slate-500">Recently created</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-600">
                  <Clock size={16} />
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold">{stats.last7}</p>
              <p className="mt-1 text-sm text-slate-500">In the last 7 days</p>
              <p className="mt-3 truncate text-sm text-slate-500">
                {stats.latest ? `Latest: ${stats.latest.title}` : 'No notes yet'}
              </p>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
