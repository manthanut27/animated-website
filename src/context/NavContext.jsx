import { createContext, useCallback, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'

export const NavbarContext = createContext([false, () => {}])
export const NavbarColorContext = createContext(['light', () => {}])
export const MediaContext = createContext({
  isMuted: true,
  setIsMuted: () => {},
  toggleMuted: () => {},
})

const NavContext = ({ children }) => {
  const { pathname } = useLocation()
  const [openPath, setOpenPath] = useState(null)
  const [navColor, setNavColor] = useState('light')
  const [isMuted, setIsMuted] = useState(true)

  // Automatically closes the overlay on route changes without an effect
  const navOpen = openPath === pathname

  const setNavOpen = useCallback(
    (next) => {
      setOpenPath((prev) => {
        const currentlyOpen = prev === pathname
        const shouldOpen = typeof next === 'function' ? Boolean(next(currentlyOpen)) : Boolean(next)
        return shouldOpen ? pathname : null
      })
    },
    [pathname],
  )

  const toggleMuted = useCallback(() => {
    setIsMuted((prev) => !prev)
  }, [])

  const navValue = useMemo(() => [navOpen, setNavOpen], [navOpen, setNavOpen])
  const colorValue = useMemo(() => [navColor, setNavColor], [navColor])
  const mediaValue = useMemo(
    () => ({ isMuted, setIsMuted, toggleMuted }),
    [isMuted, toggleMuted],
  )

  return (
    <NavbarContext.Provider value={navValue}>
      <NavbarColorContext.Provider value={colorValue}>
        <MediaContext.Provider value={mediaValue}>
          {children}
        </MediaContext.Provider>
      </NavbarColorContext.Provider>
    </NavbarContext.Provider>
  )
}

export default NavContext