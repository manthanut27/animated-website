import { useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

const Stairs = ({ children }) => {
  const { pathname } = useLocation()
  const containerRef = useRef(null)
  const overlayRef = useRef(null)
  const pageRef = useRef(null)
  const isFirstRender = useRef(true)

  useGSAP(
    () => {
      const overlay = overlayRef.current
      const page = pageRef.current
      if (!overlay || !page) return

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      const columns = overlay.querySelectorAll('.stair-col')
      gsap.killTweensOf([overlay, columns, page])

      // Skip heavy curtain sweep on initial load and when reduced motion is enabled
      if (isFirstRender.current || prefersReducedMotion) {
        isFirstRender.current = false
        gsap.set(overlay, { display: 'none', pointerEvents: 'none' })
        gsap.set(columns, { scaleY: 0 })
        gsap.set(page, { opacity: 1, y: 0 })
        return
      }

      const tl = gsap.timeline()
      tl.set(overlay, { display: 'flex', pointerEvents: 'none' })
        .fromTo(
          columns,
          { scaleY: 0, transformOrigin: 'top center' },
          {
            scaleY: 1,
            duration: 0.24,
            ease: 'power2.inOut',
            stagger: { amount: 0.1, from: 'end' },
          }
        )
        .to(columns, {
          scaleY: 0,
          transformOrigin: 'bottom center',
          duration: 0.28,
          ease: 'power3.out',
          stagger: { amount: 0.1, from: 'start' },
        })
        .set(overlay, { display: 'none', pointerEvents: 'none' })

      gsap.fromTo(
        page,
        { opacity: 0.25, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          delay: 0.18,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      )
    },
    { scope: containerRef, dependencies: [pathname] }
  )

  return (
    <div ref={containerRef} className="relative min-h-screen w-full">
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 hidden"
      >
        <div className="stair-col h-full w-1/5 border-r border-[var(--border-subtle)] bg-[#111112]" />
        <div className="stair-col h-full w-1/5 border-r border-[var(--border-subtle)] bg-[#18181a]" />
        <div className="stair-col h-full w-1/5 border-r border-[var(--border-subtle)] bg-[#131315]" />
        <div className="stair-col h-full w-1/5 border-r border-[var(--border-subtle)] bg-[#18181a]" />
        <div className="stair-col h-full w-1/5 bg-[#111112]" />
      </div>
      <div ref={pageRef}>{children}</div>
    </div>
  )
}

export default Stairs