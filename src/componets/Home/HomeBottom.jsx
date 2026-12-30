import { Link } from 'react-router-dom'
import { ArrowUpRight, Orbit } from 'lucide-react'

const HomeBottom = ({
  cards = [],
  activeIndex = 0,
  hoveredIndex = null,
  onActiveChange,
  onHoverChange,
}) => {
  if (!cards.length) return null

  const displayIndex =
    hoveredIndex !== null && cards[hoveredIndex]
      ? hoveredIndex
      : cards[activeIndex]
        ? activeIndex
        : 0
  const activeFrame = cards[displayIndex]
  const totalCount = String(cards.length).padStart(2, '0')

  const handleEnter = (idx) => {
    onActiveChange?.(idx)
    onHoverChange?.(idx)
  }

  const handleLeave = () => {
    onHoverChange?.(null)
  }

  return (
    <div className="home-enter mx-auto w-full max-w-[1440px] px-4 pb-6 pt-8 sm:px-6 sm:pb-8 lg:px-10 lg:pb-10">
      <div className="rounded-[var(--radius-lg)] border border-[rgba(236,235,230,0.1)] bg-[rgba(17,17,18,0.72)] p-3 backdrop-blur-md sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(236,235,230,0.08)] pb-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <span className="archive-index shrink-0 text-[12px] text-[var(--accent)]">
              {activeFrame.index} / {totalCount}
            </span>
            <p className="truncate text-[13px] text-[var(--text-secondary)]">
              {activeFrame.note}
            </p>
            {hoveredIndex !== null && (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                <Orbit size={12} strokeWidth={1.6} aria-hidden="true" />
                <span>3D loop</span>
              </span>
            )}
          </div>
          <Link
            to={activeFrame.to}
            className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-[var(--text-primary)] transition-surface hover:text-[var(--accent)]"
          >
            <span>Open {activeFrame.collection}</span>
            <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {cards.map((frame, idx) => {
            const isHovered = idx === hoveredIndex
            const isActive = idx === activeIndex
            const isHighlighted = isHovered || (hoveredIndex === null && isActive)

            return (
              <Link
                key={frame.index}
                to={frame.to}
                onMouseEnter={() => handleEnter(idx)}
                onMouseLeave={handleLeave}
                onFocus={() => handleEnter(idx)}
                onBlur={handleLeave}
                className={`group flex items-center gap-3 rounded-[var(--radius-md)] border p-2 transition-surface ${
                  isHighlighted
                    ? 'border-[var(--accent-border)] bg-[rgba(36,36,39,0.78)]'
                    : 'border-[rgba(236,235,230,0.08)] bg-[rgba(22,22,23,0.48)] hover:border-[rgba(236,235,230,0.2)]'
                }`}
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-[var(--radius-xs)] bg-[var(--bg)] sm:w-18">
                  <img
                    src={frame.image}
                    alt={frame.alt}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-media ${
                      isHighlighted ? 'opacity-100' : 'opacity-80 group-hover:opacity-95'
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`archive-index text-[11px] ${
                        isHighlighted ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {frame.index}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      {isHovered ? (
                        <Orbit
                          size={12}
                          strokeWidth={1.6}
                          className="text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      ) : isHighlighted ? (
                        <ArrowUpRight
                          size={12}
                          strokeWidth={1.5}
                          className="text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>{frame.collection}</span>
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[13px] font-medium text-[var(--text-primary)]">
                    {frame.title}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default HomeBottom