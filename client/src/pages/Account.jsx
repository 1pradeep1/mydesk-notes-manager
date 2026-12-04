import { useRef, useState } from 'react'
import { Calendar, Camera, FileText, KeyRound, Pencil, User as UserIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotes } from '../context/NotesContext'
import { api } from '../lib/api'
import { fullDate } from '../lib/format'
import Avatar from '../components/Avatar'
import AvatarModal from '../components/AvatarModal'
import PasswordInput from '../components/PasswordInput'
import { inputClass, primaryBtn, secondaryBtn } from '../components/styles'

const Banner = ({ error, ok }) =>
  error ? (
    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
  ) : ok ? (
    <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{ok}</p>
  ) : null

function ProfileTab({ user, setUser }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  const startEdit = () => {
    setName(user.name)
    setEmail(user.email)
    setError('')
    setOk('')
    setEditing(true)
  }

  const save = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Full name is required')
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address')
    setBusy(true)
    try {
      const d = await api('/account/profile', { method: 'PUT', body: { name, email } })
      setUser(d.user)
      setEditing(false)
      setOk('Profile updated')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-start justify-between gap-4 px-6 py-5">
        <div>
          <h3 className="font-semibold">Profile information</h3>
          <p className="text-sm text-slate-500">Your name and email are used across your workspace.</p>
        </div>
        {!editing && (
          <button onClick={startEdit} className={secondaryBtn + ' !px-3 !py-2'}>
            <Pencil size={14} /> Edit profile
          </button>
        )}
      </div>

      {!editing ? (
        <div className="border-t border-slate-100">
          {ok && (
            <div className="px-6 pt-4">
              <Banner ok={ok} />
            </div>
          )}
          {[
            ['Full name', user.name],
            ['Email address', user.email],
            ['Account created', fullDate(user.createdAt)],
          ].map(([label, value]) => (
            <div key={label} className="mx-6 flex items-center border-b border-slate-100 py-4 text-sm last:border-b-0">
              <span className="w-40 text-slate-500">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={save} noValidate>
          <div className="space-y-4 border-t border-slate-100 px-6 py-5">
            <Banner error={error} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Full name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={inputClass} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Email address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Account created</label>
                <input value={fullDate(user.createdAt)} disabled className={inputClass + ' bg-slate-50 text-slate-500'} />
                <p className="mt-1.5 text-xs text-slate-500">This can’t be changed.</p>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 rounded-b-xl border-t border-slate-100 bg-slate-50 px-6 py-4">
            <button type="button" onClick={() => setEditing(false)} className={secondaryBtn}>
              Cancel
            </button>
            <button type="submit" disabled={busy} className={primaryBtn}>
              {busy ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

function PasswordTab() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setOk('')
    if (!current || !next || !confirm) return setError('Fill in all password fields')
    if (next.length < 8 || !/\d/.test(next)) return setError('Password needs at least 8 characters, including a number')
    if (next !== confirm) return setError('New passwords do not match')
    setBusy(true)
    try {
      await api('/account/password', {
        method: 'PUT',
        body: { currentPassword: current, newPassword: next, confirmPassword: confirm },
      })
      setCurrent('')
      setNext('')
      setConfirm('')
      setOk('Password updated')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="px-6 py-5">
        <h3 className="font-semibold">Change password</h3>
        <p className="text-sm text-slate-500">
          Use at least 8 characters, including a number. You’ll stay logged in on this device.
        </p>
      </div>
      <form onSubmit={submit} noValidate>
        <div className="space-y-4 border-t border-slate-100 px-6 py-5">
          <Banner error={error} ok={ok} />
          <div>
            <label className="mb-1.5 block text-sm font-medium">Current password</label>
            <PasswordInput value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">New password</label>
            <PasswordInput value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Confirm new password</label>
            <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        <div className="flex justify-end rounded-b-xl border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button type="submit" disabled={busy} className={primaryBtn}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default function Account() {
  const { user, setUser } = useAuth()
  const { stats } = useNotes()
  const [tab, setTab] = useState('profile')
  const [cropSrc, setCropSrc] = useState(null)
  const [photoError, setPhotoError] = useState('')
  const fileRef = useRef(null)

  const pick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    setPhotoError('')
    if (!file) return
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return setPhotoError('Use a PNG, JPG or WebP image')
    if (file.size > 5 * 1024 * 1024) return setPhotoError('Image must be under 5 MB')
    const reader = new FileReader()
    reader.onload = () => setCropSrc(reader.result)
    reader.readAsDataURL(file)
  }

  const saveAvatar = async (avatar) => {
    const d = await api('/account/avatar', { method: 'PUT', body: { avatar } })
    setUser(d.user)
    setCropSrc(null)
  }

  const removeAvatar = async () => {
    setPhotoError('')
    try {
      const d = await api('/account/avatar', { method: 'PUT', body: { avatar: '' } })
      setUser(d.user)
    } catch (err) {
      setPhotoError(err.message)
    }
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const notesCount = stats ? stats.total : user.notesCount

  const tabClass = (t) =>
    `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
      tab === t ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'
    }`

  return (
    <div className="mx-auto max-w-5xl">
      <h2 className="text-2xl font-semibold">My Account</h2>
      <p className="mt-1 text-sm text-slate-500">Manage your profile details and password.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_1fr]">
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="relative inline-block">
              <Avatar user={user} size={80} />
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
                aria-label="Change photo"
              >
                <Camera size={15} />
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className="hidden" />
            </div>
            <p className="mt-4 font-semibold">{user.name}</p>
            <p className="break-all text-sm text-slate-500">{user.email}</p>
            {user.avatar && (
              <button onClick={removeAvatar} className="mt-2 text-xs text-slate-500 hover:text-red-600">
                Remove photo
              </button>
            )}
            {photoError && <p className="mt-2 text-xs text-red-600">{photoError}</p>}

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-500">
              <p className="flex items-center gap-2">
                <Calendar size={15} /> Member since {memberSince}
              </p>
              <p className="flex items-center gap-2">
                <FileText size={15} /> {notesCount} {notesCount === 1 ? 'note' : 'notes'} saved
              </p>
            </div>
          </section>

          <nav className="rounded-xl border border-slate-200 bg-white p-2">
            <button onClick={() => setTab('profile')} className={tabClass('profile')}>
              <UserIcon size={16} /> Profile
            </button>
            <button onClick={() => setTab('password')} className={tabClass('password')}>
              <KeyRound size={16} /> Change password
            </button>
          </nav>
        </div>

        {tab === 'profile' ? <ProfileTab user={user} setUser={setUser} /> : <PasswordTab />}
      </div>

      {cropSrc && <AvatarModal src={cropSrc} onClose={() => setCropSrc(null)} onSave={saveAvatar} />}
    </div>
  )
}
