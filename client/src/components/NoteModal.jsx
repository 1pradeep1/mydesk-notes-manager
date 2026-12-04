import { useState } from 'react'
import { X } from 'lucide-react'
import Modal from './Modal'
import { api } from '../lib/api'
import { fullDate } from '../lib/format'
import { inputClass, primaryBtn, secondaryBtn } from './styles'

export default function NoteModal({ note, onClose, onSaved }) {
  const editing = !!note
  const [title, setTitle] = useState(note?.title || '')
  const [description, setDescription] = useState(note?.description || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!title.trim()) return setError('Title is required')
    setBusy(true)
    try {
      await api(editing ? `/notes/${note._id}` : '/notes', {
        method: editing ? 'PUT' : 'POST',
        body: { title, description },
      })
      onSaved()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="flex items-start justify-between px-6 pt-6">
          <div>
            <h2 className="text-lg font-semibold">{editing ? 'Edit note' : 'Create new note'}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {editing
                ? `Created ${fullDate(note.createdAt)}`
                : 'Capture an idea, task or reminder. You can edit it anytime.'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <div>
            <label className="mb-1.5 block text-sm font-medium">Title</label>
            <input
              autoFocus
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sprint planning takeaways"
              className={inputClass}
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium">Description</label>
              <span className="text-xs text-slate-400">{description.length}/1000</span>
            </div>
            <textarea
              rows={6}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write the details you want to remember..."
              className={inputClass + ' resize-none'}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button type="button" onClick={onClose} className={secondaryBtn}>
            Cancel
          </button>
          <button type="submit" disabled={busy} className={primaryBtn}>
            {busy ? 'Saving…' : 'Save note'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
