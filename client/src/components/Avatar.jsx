import { initials } from '../lib/format'

export default function Avatar({ user, size = 32, className = '' }) {
  const style = { width: size, height: size, fontSize: Math.max(10, size * 0.36) }
  if (user?.avatar) {
    return <img src={user.avatar} alt="" style={style} className={`shrink-0 rounded-full object-cover ${className}`} />
  }
  return (
    <span
      style={style}
      className={`flex shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600 ${className}`}
    >
      {initials(user?.name)}
    </span>
  )
}
