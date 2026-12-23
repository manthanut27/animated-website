import { useContext, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowUpRight, X } from 'lucide-react'
import { NavbarContext } from '../../context/NavContext'

const ARCHIVE_LINKS = [
  {
    index: '01',
    label: 'Home',
    to: '/',
    description: 'Motion reel and curated index',
    meta: 'Reel 01',
    preview: '/images/sidebar.avif',
    previewAlt: 'Quiet seasonal landscape preview from the archive',
  },
  {
    index: '02',
    label: 'Nature',
    to: '/nature',
    description: 'Canopy, water, and terrain studies',
    meta: '06 plates',
    preview: '/images/sidebar2.avif',
    previewAlt: 'Japanese forest and mountain study preview',
  },
  {
    index: '03',
    label: 'Gallery',
    to: '/gallery',
    description: 'Contact sheet and saved frames',
    meta: '07 plates',
    preview: '/images/sidebar4.avif',
    previewAlt: 'Editorial gallery contact sheet preview',
  },
]

const FullScreenNav = () => {
  const rootRef = useRef(null)
  const closeButtonRef = useRef(null)
  const [navOpen, setNavOpen] = useContext(NavbarContext)
  const { pathname } = useLocation()

  const activeRouteIndex = Math.max(
    0,
    ARCHIVE_LINKS.findIndex((item) => item.to === pathname)
  )
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const previewIndex = hoveredIndex ?? activeRouteIndex

  const closeNav = () => {
    setHoveredIndex(null)
    setNavOpen(false)
  }

  // Escape key & body scroll lock
  useEffect(() => {
    if (!navOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setNavOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [navOpen, setNavOpen])

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      const curtains = root.querySelectorAll('.nav-curtain')
      const items = root.querySelectorAll('.nav-item')
      const chrome = root.querySelectorAll('.nav-chrome')

      gsap.killTweensOf([root, curtains, items, chrome])

      if (prefersReducedMotion) {
        gsap.set(root, {
          autoAlpha: navOpen ? 1 : 0,
          pointerEvents: navOpen ? 'auto' : 'none',
        })
        gsap.set(curtains, { scaleY: navOpen ? 1 : 0 })
        gsap.set(items, { opacity: navOpen ? 1 : 0, y: 0 })
        gsap.set(chrome, { opacity: navOpen ? 1 : 0 })
        return
      }

      if (navOpen) {
        const tl = gsap.timeline()
        tl.set(root, { autoAlpha: 1, pointerEvents: 'auto' })
          .fromTo(
            curtains,
            { scaleY: 0 },
            {
              scaleY: 1,
              duration: 0.34,
              ease: 'power3.out',
              stagger: { amount: 0.14, from: 'start' },
            }
          )
          .fromTo(
            chrome,
            { opacity: 0 },
            { opacity: 1, duration: 0.2, ease: 'power2.out' },
            '-=0.14'
          )
          .fromTo(
            items,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.3,
              ease: 'power3.out',
              stagger: 0.055,
            },
            '-=0.18'
          )
      } else {
        const tl = gsap.timeline()
        tl.to(items, {
          opacity: 0,
          y: 10,
          duration: 0.14,
          ease: 'power2.in',
          stagger: 0.025,
        })
          .to(chrome, { opacity: 0, duration: 0.12 }, '<')
          .to(
            curtains,
            {
              scaleY: 0,
              duration: 0.24,
              ease: 'power3.in',
              stagger: { amount: 0.08, from: 'end' },
            },
            '-=0.05'
          )
          .set(root, { autoAlpha: 0, pointerEvents: 'none' })
      }
    },
    { scope: rootRef, dependencies: [navOpen] }
  )

  const currentPreview = ARCHIVE_LINKS[previewIndex] ?? ARCHIVE_LINKS[0]

  return (
    <div
      ref={rootRef}
      id="fullscreennav"
      role="dialog"
      aria-modal="true"
      aria-label="Archive navigation"
      aria-hidden={!navOpen}
      style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
      className="fixed inset-0 z-50 overflow-y-auto text-[var(--text-primary)]"
    >
      {/* Background curtains */}
      <div className="pointer-events-none fixed inset-0 flex" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="nav-curtain h-full w-1/5 origin-top border-r border-[var(--border-subtle)] bg-[var(--bg-deep)] last:border-r-0"
            style={{ transform: 'scaleY(0)' }}
          />
        ))}
      </div>

      {/* Overlay content */}
      <div className="relative z-10 flex min-h-full flex-col justify-between">
        {/* Header bar */}
        <div className="nav-chrome h-16 border-b border-[var(--border)]">
          <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
            <Link
              to="/"
              onClick={closeNav}
              className="inline-flex items-baseline gap-2.5 text-[var(--text-primary)] transition-surface hover:opacity-80"
            >
              <span className="font-display text-[17px] tracking-tight sm:text-[18px]">
                Japan
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                Index
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 text-[12px] text-[var(--text-muted)] sm:inline-flex">
                <kbd className="keycap">Esc</kbd>
                <span>Close</span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeNav}
                aria-label="Close navigation menu"
                className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-surface hover:border-[var(--border-strong)] hover:bg-[var(--surface-raised)]"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main navigation grid */}
        <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
          <nav
            aria-label="Archive sections"
            className="flex flex-col border-t border-[var(--border)] lg:col-span-7"
          >
            {ARCHIVE_LINKS.map((item, idx) => {
              const isActive = pathname === item.to
              const isFocused = previewIndex === idx

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeNav}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onFocus={() => setHoveredIndex(idx)}
                  className="nav-item group flex items-center justify-between gap-4 border-b border-[var(--border)] py-6 transition-surface hover:bg-[rgba(255,255,255,0.02)] sm:py-8 lg:px-3"
                >
                  <div className="flex items-baseline gap-5 sm:gap-8">
                    <span
                      className={`archive-index text-[12px] transition-surface ${
                        isActive || isFocused
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {item.index}
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <span
                        className={`font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02] tracking-tight transition-surface ${
                          isActive
                            ? 'text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="text-[13px] text-[var(--text-muted)]">
                        {item.description}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden font-mono-tabular text-[12px] text-[var(--text-muted)] sm:inline">
                      {item.meta}
                    </span>
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border transition-surface ${
                        isActive || isFocused
                          ? 'border-[var(--accent-border)] text-[var(--accent)]'
                          : 'border-[var(--border)] text-[var(--text-muted)] group-hover:border-[var(--border-strong)] group-hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </nav>

          {/* Dynamic preview frame */}
          <div className="nav-chrome hidden lg:col-span-5 lg:block">
            <figure className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-2">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--bg)]">
                {ARCHIVE_LINKS.map((item, idx) => (
                  <img
                    key={item.preview}
                    src={item.preview}
                    alt={item.previewAlt}
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-media ${
                      previewIndex === idx ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ))}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(17,17,18,0.68)] via-transparent to-transparent"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 text-[12px]">
                  <span className="font-medium text-[var(--text-primary)]">
                    {currentPreview.label}
                  </span>
                  <span className="font-mono-tabular text-[var(--text-secondary)]">
                    {currentPreview.index} / 03
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>
        </div>

        {/* Footer metadata */}
        <footer className="nav-chrome border-t border-[var(--border)] py-4">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 text-[12px] text-[var(--text-muted)] sm:px-6 lg:px-10">
            <span className="font-mono-tabular">
              03 sections · 13 plates · 01 motion reel
            </span>
            <span>Observational archive · Japan</span>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default FullScreenNav