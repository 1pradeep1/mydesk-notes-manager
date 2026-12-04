import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { LayoutDashboard, FileText, User, LogOut, NotebookPen, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotes } from '../context/NotesContext'
import Avatar from './Avatar'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/notes', label: 'My Notes', icon: FileText, badge: true },
  { to: '/account', label: 'My Account', icon: User },
]
const titles = { '/dashboard': 'Dashboard', '/notes': 'My Notes', '/account': 'My Account' }

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'
  }`

export default function Layout() {
  const { user, logout } = useAuth()
  const { stats } = useNotes()
  const { pathname, search } = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const onSearch = (e) => {
    e.preventDefault()
    const q = String(new FormData(e.currentTarget).get('q') || '').trim()
    navigate(q ? `/notes?search=${encodeURIComponent(q)}` : '/notes')
  }

  const onLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <NotebookPen size={18} />
          </span>
          <span className="font-semibold">MyDesk</span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {links.map(({ to, label, icon: Icon, badge }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <Icon size={18} />
              <span className="flex-1">{label}</span>
              {badge && stats && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">{stats.total}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar user={user} size={34} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6">
          <h1 className="text-sm font-semibold">{titles[pathname] || 'MyDesk'}</h1>
          <div className="flex items-center gap-4">
            <form onSubmit={onSearch} className="relative hidden sm:block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                key={pathname + search}
                name="q"
                defaultValue={pathname === '/notes' ? params.get('search') || '' : ''}
                placeholder="Search notes..."
                className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </form>
            <div className="flex items-center gap-2">
              <Avatar user={user} size={30} />
              <span className="hidden text-sm font-medium sm:inline">{user.name}</span>
            </div>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
          <button onClick={onLogout} className="ml-auto flex items-center gap-2 px-3 py-2 text-sm text-slate-600">
            <LogOut size={16} />
          </button>
        </nav>

        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
