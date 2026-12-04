import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import Modal from './Modal'
import { api } from '../lib/api'
import { secondaryBtn } from './styles'

export default function DeleteModal({ note, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const remove = async () => {
    setBusy(true)
    setError('')
    try {
      await api(`/notes/${note._id}`, { method: 'DELETE' })
      onDeleted()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose} width="max-w-md">
      <div className="flex gap-4 p-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Trash2 size={18} />
        </span>
        <div>
          <h2 className="text-lg font-semibold">Delete this note?</h2>
          <p className="mt-1 text-sm text-slate-500">
            “{note.title}” will be permanently removed from your workspace. This can’t be undone.
          </p>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>
      </div>
      <div className="flex justify-end gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50 px-6 py-4">
        <button onClick={onClose} className={secondaryBtn}>
          Cancel
        </button>
        <button
          onClick={remove}
          disabled={busy}
          className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {busy ? 'Deleting…' : 'Delete note'}
        </button>
      </div>
    </Modal>
  )
}
