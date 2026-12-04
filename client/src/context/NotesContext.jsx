import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api'
import NoteModal from '../components/NoteModal'
import DeleteModal from '../components/DeleteModal'

const NotesContext = createContext(null)

export function NotesProvider({ children }) {
  const [version, setVersion] = useState(0)
  const [stats, setStats] = useState(null)
  const [modal, setModal] = useState(null)

  useEffect(() => {
    let alive = true
    api('/notes/stats')
      .then((d) => alive && setStats(d))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [version])

  const refresh = useCallback(() => setVersion((v) => v + 1), [])
  const close = useCallback(() => setModal(null), [])

  const value = {
    version,
    stats,
    refresh,
    openCreate: () => setModal({ type: 'create' }),
    openEdit: (note) => setModal({ type: 'edit', note }),
    openDelete: (note) => setModal({ type: 'delete', note }),
  }

  const saved = () => {
    close()
    refresh()
  }

  return (
    <NotesContext.Provider value={value}>
      {children}
      {modal?.type === 'create' && <NoteModal onClose={close} onSaved={saved} />}
      {modal?.type === 'edit' && <NoteModal note={modal.note} onClose={close} onSaved={saved} />}
      {modal?.type === 'delete' && <DeleteModal note={modal.note} onClose={close} onDeleted={saved} />}
    </NotesContext.Provider>
  )
}

export const useNotes = () => useContext(NotesContext)
