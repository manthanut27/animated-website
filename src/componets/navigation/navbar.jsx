import { useContext, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { NavbarContext } from '../../context/NavContext'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/nature', label: 'Nature', end: false },
  { to: '/gallery', label: 'Gallery', end: false },
]

const Navbar = () => {
  const [navOpen, setNavOpen] = useContext(NavbarContext)
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      const isEditable =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      if (isEditable) return

      if (event.key.toLowerCase() === 'm') {
        event.preventDefault()
        setNavOpen((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setNavOpen])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-16 transition-surface ${
        isHome
          ? 'bg-[rgba(17,17,18,0.42)] backdrop-blur-md border-b border-[rgba(236,235,230,0.08)]'
          : 'bg-[rgba(22,22,23,0.88)] backdrop-blur-md border-b border-[var(--border)]'
      }`}
    >
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          to="/"
          className="inline-flex items-baseline gap-2.5 text-[var(--text-primary)] transition-surface hover:opacity-80"
          aria-label="Japan visual archive — home"
        >
          <span className="font-display text-[17px] tracking-tight sm:text-[18px]">
            Japan
          </span>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            Archive
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative py-1 text-[13px] font-medium transition-surface ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-[2px] h-px bg-[var(--accent)] transition-surface ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-[12px] text-[var(--text-muted)] sm:inline-flex">
            <kbd className="keycap">M</kbd>
            <span>Menu</span>
          </span>

          <button
            type="button"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={navOpen}
            aria-controls="fullscreennav"
            className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[rgba(28,28,30,0.68)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-surface hover:border-[var(--border-strong)] hover:bg-[var(--surface-raised)]"
          >
            <Menu size={16} strokeWidth={1.5} aria-hidden="true" />
            <span className="sm:hidden">Menu</span>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
