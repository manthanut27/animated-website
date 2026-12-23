import { useContext, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { MediaContext } from '../context/NavContext'
import Video from '../componets/Home/Video'
import HomeTop from '../componets/Home/HomeTop'
import HomeBottom from '../componets/Home/HomeBottom'

const getInitialPlayState = () => {
  if (typeof window === 'undefined') return true
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const Home = () => {
  const homeRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(getInitialPlayState)
  const { isMuted, toggleMuted } = useContext(MediaContext)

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
      {/* Background film loop */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <Video isPlaying={isPlaying} isMuted={isMuted} />
        {/* Neutral darkroom scrim for crisp typography contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[rgba(17,17,18,0.44)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[rgba(17,17,18,0.58)] via-[rgba(17,17,18,0.22)] to-[rgba(17,17,18,0.82)]"
        />
      </div>

      {/* Foreground editorial hero */}
      <div className="relative z-10 flex min-h-[100svh] flex-col justify-between">
        <HomeTop
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((prev) => !prev)}
          isMuted={isMuted}
          onToggleMute={toggleMuted}
        />
        <HomeBottom />
      </div>
    </section>
  )
}

export default Home