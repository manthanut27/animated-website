import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

const PREVIEW_FRAMES = [
  {
    index: '01',
    title: 'Canopy study',
    collection: 'Nature',
    note: 'Filtered morning light across cedar slopes',
    to: '/nature',
    image: '/images/nature1.jpg',
    alt: 'Japanese forest canopy bathed in quiet morning light',
  },
  {
    index: '02',
    title: 'Still water',
    collection: 'Nature',
    note: 'Low mist holding along a mountain shoreline',
    to: '/nature',
    image: '/images/nature3.jpg',
    alt: 'Still water framed by quiet misty terrain',
  },
  {
    index: '03',
    title: 'Contact sheet',
    collection: 'Gallery',
    note: 'Seven curated plates ready for inspection',
    to: '/gallery',
    image: '/images/pic2.jpg',
    alt: 'Curated still frame from the gallery contact sheet',
  },
]

const HomeBottom = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeFrame = PREVIEW_FRAMES[activeIndex]

  return (
    <div className="home-enter mx-auto w-full max-w-[1440px] px-4 pb-6 pt-12 sm:px-6 sm:pb-8 lg:px-10 lg:pb-10">
      <div className="rounded-[var(--radius-lg)] border border-[rgba(236,235,230,0.1)] bg-[rgba(17,17,18,0.68)] p-3 backdrop-blur-md sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(236,235,230,0.08)] pb-3">
          <div className="flex items-baseline gap-3">
            <span className="archive-index text-[12px] text-[var(--accent)]">
              {activeFrame.index} / 03
            </span>
            <p className="text-[13px] text-[var(--text-secondary)]">
              {activeFrame.note}
            </p>
          </div>
          <Link
            to={activeFrame.to}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-primary)] transition-surface hover:text-[var(--accent)]"
          >
            <span>Open {activeFrame.collection}</span>
            <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {PREVIEW_FRAMES.map((frame, idx) => {
            const isActive = idx === activeIndex
            return (
              <Link
                key={frame.index}
                to={frame.to}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                className={`group flex items-center gap-3 rounded-[var(--radius-md)] border p-2 transition-surface ${
                  isActive
                    ? 'border-[var(--accent-border)] bg-[rgba(36,36,39,0.72)]'
                    : 'border-[rgba(236,235,230,0.08)] bg-[rgba(22,22,23,0.48)] hover:border-[rgba(236,235,230,0.18)]'
                }`}
              >
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius-xs)] bg-[var(--bg)]">
                  <img
                    src={frame.image}
                    alt={frame.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-media group-hover:opacity-90"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="archive-index text-[11px] text-[var(--text-muted)]">
                      {frame.index}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {frame.collection}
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