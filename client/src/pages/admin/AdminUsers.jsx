import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Trash2 } from 'lucide-react'
import { api } from '../../lib/api'
import { fullDate } from '../../lib/format'
import ConfirmModal from '../../components/ConfirmModal'
import { inputClass, secondaryBtn } from '../../components/styles'

export default function AdminUsers() {
  const navigate = useNavigate()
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
    api(`/admin/users?search=${encodeURIComponent(debounced)}&page=${page}&limit=10`)
      .then((d) => {
        setData(d)
        setError('')
      })
      .catch((err) => setError(err.message))
  }, [debounced, page])

  useEffect(() => {
    load()
  }, [load])

  const toggle = async (u) => {
    try {
      await api(`/admin/users/${u._id}`, { method: 'PATCH', body: { isActive: !u.isActive } })
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  const remove = async () => {
    await api(`/admin/users/${toDelete._id}`, { method: 'DELETE' })
    setToDelete(null)
    load()
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h2 className="text-2xl font-semibold">Users</h2>
      <p className="mt-1 text-sm text-slate-500">View accounts, deactivate access, or remove users with their notes.</p>

      <div className="relative mt-6 max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          className={inputClass + ' pl-9'}
        />
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">User</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Notes</th>
              <th className="px-5 py-3 font-medium">Joined</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!data && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            )}
            {data && data.users.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                  No users found.
                </td>
              </tr>
            )}
            {data &&
              data.users.map((u) => (
                <tr key={u._id} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-5 py-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-3 capitalize">{u.role}</td>
                  <td className="px-5 py-3">
                    {u.notesCount > 0 ? (
                      <button onClick={() => navigate(`/admin/notes?user=${u._id}`)} className="text-blue-600 hover:underline">
                        {u.notesCount}
                      </button>
                    ) : (
                      0
                    )}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{fullDate(u.createdAt)}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {u.role === 'admin' ? (
                      <p className="text-right text-xs text-slate-400">Protected</p>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => toggle(u)} className={secondaryBtn + ' !px-3 !py-1.5 !text-xs'}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setToDelete(u)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-red-600"
                          aria-label="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>
            Page {data.page} of {data.pages} · {data.total} users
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
          title="Delete this user?"
          message={`${toDelete.name} (${toDelete.email}) and all of their notes will be permanently removed. This can’t be undone.`}
          confirmLabel="Delete user"
          onClose={() => setToDelete(null)}
          onConfirm={remove}
        />
      )}
    </div>
  )
}
