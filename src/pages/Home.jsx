import { useCallback, useContext, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { MediaContext } from '../context/NavContext'
import Video from '../componets/Home/Video'
import HomeTop from '../componets/Home/HomeTop'
import HomeBottom from '../componets/Home/HomeBottom'
import HeroWebGL from '../componets/Home/HeroWebGL'
import HeroBackgroundWebGL from '../componets/Home/HeroBackgroundWebGL'

const HERO_CARDS = [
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
  {
    index: '04',
    title: 'Moss ridge',
    collection: 'Nature',
    note: 'Quiet dusk settling over terraced evergreens',
    to: '/nature',
    image: '/images/nature2.jpg',
    alt: 'Evergreen ridge softened by dusk light',
  },
  {
    index: '05',
    title: 'Slate horizon',
    collection: 'Gallery',
    note: 'Layered horizon study from the still-frame reel',
    to: '/gallery',
    image: '/images/pic4.jpg',
    alt: 'Layered landscape plate from the gallery archive',
  },
]

const getInitialPlayState = () => {
  if (typeof window === 'undefined') return true
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const Home = () => {
  const homeRef = useRef(null)
  const navigate = useNavigate()
  const [isPlaying, setIsPlaying] = useState(getInitialPlayState)
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const { isMuted, toggleMuted } = useContext(MediaContext)

  const focusedIndex = hoveredIndex ?? activeIndex
  const focusedCard = HERO_CARDS[focusedIndex] ?? HERO_CARDS[0]

  const handleCardClick = useCallback(
    (card) => {
      if (card?.to) {
        navigate(card.to)
      }
    },
    [navigate]
  )

  const handleActiveChange = useCallback((index) => {
    if (typeof index === 'number' && index >= 0 && index < HERO_CARDS.length) {
      setActiveIndex(index)
    }
  }, [])

  useGSAP(
    () => {
      const root = homeRef.current
      if (!root) return

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
      const targets = root.querySelectorAll('.home-enter')

      if (prefersReducedMotion) {
        gsap.set(targets, { opacity: 1, y: 0 })
        return
      }

      gsap.fromTo(
        targets,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power3.out',
          stagger: 0.07,
          clearProps: 'transform',
        }
      )
    },
    { scope: homeRef }
  )

  return (
    <section
      ref={homeRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-[var(--bg-deep)]"
    >
      {/* Background film loop + animated WebGL darkroom field */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <Video isPlaying={isPlaying} isMuted={isMuted} className="opacity-35" />
        <HeroBackgroundWebGL
          isPlaying={isPlaying}
          activeIndex={activeIndex}
          isHovering={hoveredIndex !== null}
          className="absolute inset-0 h-full w-full"
        />
        {/* Neutral darkroom scrim for crisp typography and WebGL plate separation */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[rgba(17,17,18,0.28)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[rgba(17,17,18,0.68)] via-[rgba(17,17,18,0.24)] to-[rgba(17,17,18,0.88)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[rgba(17,17,18,0.72)] via-[rgba(17,17,18,0.14)] to-[rgba(17,17,18,0.28)]"
        />
      </div>

      {/* Foreground editorial hero */}
      <div className="relative z-10 flex min-h-[100svh] flex-col justify-between">
        <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-8 px-4 pt-24 sm:px-6 sm:pt-28 lg:grid-cols-12 lg:gap-6 lg:px-10 lg:pt-24">
          {/* Left editorial column */}
          <div className="lg:col-span-5">
            <HomeTop
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              isMuted={isMuted}
              onToggleMute={toggleMuted}
            />
          </div>

          {/* Right interactive 3D WebGL card-loop stage */}
          <div className="home-enter relative lg:col-span-7">
            <div className="relative h-[300px] w-full overflow-hidden rounded-[var(--radius-lg)] sm:h-[360px] lg:h-[460px] xl:h-[520px]">
              <HeroWebGL
                cards={HERO_CARDS}
                activeIndex={activeIndex}
                hoveredIndex={hoveredIndex}
                isPlaying={isPlaying}
                onActiveChange={handleActiveChange}
                onCardClick={handleCardClick}
                className="h-full w-full"
              />
            </div>

            {/* Subtle active plate readout beneath/alongside the 3D stage */}
            <div className="pointer-events-none mt-2 flex items-center justify-between gap-3 px-1 text-[12px] text-[var(--text-muted)]">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="archive-index shrink-0 text-[var(--accent)]">
                  Plate {focusedCard.index}
                </span>
                <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border-strong)]" />
                <span className="truncate text-[var(--text-secondary)]">
                  {focusedCard.title}
                </span>
              </div>
              <span className="shrink-0 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {hoveredIndex !== null ? 'Loop focus active' : 'Click a plate to open'}
              </span>
            </div>
          </div>
        </div>

        <HomeBottom
          cards={HERO_CARDS}
          activeIndex={activeIndex}
          hoveredIndex={hoveredIndex}
          onActiveChange={handleActiveChange}
          onHoverChange={setHoveredIndex}
        />
      </div>
    </section>
  )
}

export default Home