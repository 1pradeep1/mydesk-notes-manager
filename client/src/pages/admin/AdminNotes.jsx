import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api'
import { fullDate } from '../../lib/format'
import ConfirmModal from '../../components/ConfirmModal'
import { inputClass, secondaryBtn } from '../../components/styles'

export default function AdminNotes() {
  const [params, setParams] = useSearchParams()
  const userId = params.get('user') || ''
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [toDelete, setToDelete] = useState(null)

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(t)
  }, [search])

  const load = useCallback(() => {
    api(`/admin/notes?search=${encodeURIComponent(debounced)}&user=${userId}&page=${page}&limit=10`)
      .then((d) => {
        setData(d)
        setError('')
      })
      .catch((err) => setError(err.message))
  }, [debounced, userId, page])

  useEffect(() => {
    load()
  }, [load])

  const remove = async () => {
    await api(`/admin/notes/${toDelete._id}`, { method: 'DELETE' })
    setToDelete(null)
    load()
  }

  const filteredUser = userId && data && data.notes[0] && data.notes[0].user ? data.notes[0].user : null

  return (
    <div className="mx-auto max-w-6xl">
      <h2 className="text-2xl font-semibold">Notes</h2>
      <p className="mt-1 text-sm text-slate-500">Every note created through the user application.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or description"
            className={inputClass + ' pl-9'}
          />
        </div>
        {userId && (
          <button
            onClick={() => {
              setParams({})
              setPage(1)
            }}
            className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-sm text-blue-700"
          >
            Filtered by {filteredUser ? filteredUser.name : 'user'} <X size={14} />
          </button>
        )}
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Note</th>
              <th className="px-5 py-3 font-medium">Owner</th>
              <th className="px-5 py-3 font-medium">Created</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!data && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            )}
            {data && data.notes.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                  No notes found.
                </td>
              </tr>
            )}
            {data &&
              data.notes.map((n) => (
                <tr key={n._id} className="border-b border-slate-100 align-top last:border-b-0">
                  <td className="px-5 py-3">
                    <p className="font-medium">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 max-w-md text-xs text-slate-500">{n.description || 'No description'}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p>{n.user ? n.user.name : 'Deleted user'}</p>
                    <p className="text-xs text-slate-500">{n.user ? n.user.email : ''}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{fullDate(n.createdAt)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setToDelete(n)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-red-600"
                      aria-label="Delete note"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>
            Page {data.page} of {data.pages} · {data.total} notes
          </span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={secondaryBtn + ' !py-1.5 disabled:opacity-50'}>
              Previous
            </button>
            <button disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className={secondaryBtn + ' !py-1.5 disabled:opacity-50'}>
              Next
            </button>
          </div>
        </div>
      )}

      {toDelete && (
        <ConfirmModal
          title="Delete this note?"
          message={`“${toDelete.title}” will be permanently removed. This can’t be undone.`}
          confirmLabel="Delete note"
          onClose={() => setToDelete(null)}
          onConfirm={remove}
        />
      )}
    </div>
  )
}
