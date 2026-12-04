import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Calendar, FileText, LayoutGrid, List, Pencil, Plus, SearchX, Trash2, X } from 'lucide-react'
import { api } from '../lib/api'
import { useNotes } from '../context/NotesContext'
import { fullDate, relativeDate } from '../lib/format'
import { inputClass, primaryBtn, secondaryBtn } from '../components/styles'

export default function Notes() {
  const { version, stats, openCreate, openEdit, openDelete } = useNotes()
  const [params, setParams] = useSearchParams()
  const search = params.get('search') || ''
  const sort = params.get('sort') || 'newest'

  const [text, setText] = useState(search)
  const [view, setView] = useState(() => localStorage.getItem('mydesk_view') || 'grid')
  const [notes, setNotes] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true })
  }

  // keep the box in sync when the top-bar search changes the URL
  useEffect(() => {
    setText(search)
  }, [search])

  // debounce typing into the URL
  useEffect(() => {
    const t = setTimeout(() => {
      if (text.trim() !== search) update({ search: text.trim() })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  useEffect(() => {
    let alive = true
    api(`/notes?search=${encodeURIComponent(search)}&sort=${sort}`)
      .then((d) => {
        if (!alive) return
        setNotes(d.notes)
        setError('')
        setLoaded(true)
      })
      .catch((err) => alive && setError(err.message))
    return () => {
      alive = false
    }
  }, [search, sort, version])

  const changeView = (v) => {
    setView(v)
    localStorage.setItem('mydesk_view', v)
  }

  const clearSearch = () => {
    setText('')
    update({ search: '' })
  }

  const total = stats ? stats.total : notes.length
  const isEmpty = loaded && !search && notes.length === 0
  const noResults = loaded && !!search && notes.length === 0

  const toggle = (v) =>
    `flex h-8 w-8 items-center justify-center rounded-md ${
      view === v ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-slate-600'
    }`

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">My Notes</h2>
          <p className="mt-1 text-sm text-slate-500">
            {total} {total === 1 ? 'note' : 'notes'} in your workspace
          </p>
        </div>
        <button onClick={openCreate} className={primaryBtn}>
          <Plus size={16} /> Create new note
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search by title or description"
            className={inputClass + ' pr-9'}
          />
          {text && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-3 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
          </select>
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button onClick={() => changeView('grid')} className={toggle('grid')} aria-label="Grid view">
              <LayoutGrid size={16} />
            </button>
            <button onClick={() => changeView('list')} className={toggle('list')} aria-label="List view">
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {search && loaded && (
        <p className="mt-4 text-sm text-slate-500">
          {notes.length} {notes.length === 1 ? 'result' : 'results'} for “<span className="text-slate-900">{search}</span>”
        </p>
      )}

      {error && <p className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {isEmpty && (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <FileText size={20} />
          </span>
          <p className="mt-4 font-semibold">Your workspace is empty</p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Notes you create will live here. Jot down a meeting takeaway, a reading list or tomorrow’s to-dos.
          </p>
          <button onClick={openCreate} className={primaryBtn + ' mt-5'}>
            <Plus size={16} /> Create new note
          </button>
        </div>
      )}

      {noResults && (
        <div className="mt-4 flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <SearchX size={20} />
          </span>
          <p className="mt-4 font-semibold">No matching notes</p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Nothing matches “{search}”. Try a different keyword or clear the search.
          </p>
          <button onClick={clearSearch} className={secondaryBtn + ' mt-5'}>
            Clear search
          </button>
        </div>
      )}

      {notes.length > 0 && view === 'grid' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {notes.map((n) => (
            <article key={n._id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="truncate font-semibold">{n.title}</h3>
              <p className="mt-2 line-clamp-3 flex-1 whitespace-pre-line text-sm text-slate-500">
                {n.description || 'No description'}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar size={13} /> {fullDate(n.createdAt)}
                </span>
                <div className="flex items-center gap-3 text-slate-400">
                  <button onClick={() => openEdit(n)} className="hover:text-slate-700" aria-label="Edit note">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => openDelete(n)} className="hover:text-red-600" aria-label="Delete note">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {notes.length > 0 && view === 'list' && (
        <ul className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {notes.map((n) => (
            <li key={n._id} className="border-b border-slate-100 px-5 py-4 last:border-b-0">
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
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">{n.description || 'No description'}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
