import { useEffect, useRef } from 'react'

const Video = ({
  isPlaying = true,
  isMuted = true,
  src = '/video/bg.mp4',
  className = '',
}) => {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = isMuted
  }, [isMuted])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      const playPromise = video.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay may be blocked by browser policy; keep silent.
        })
      }
    } else {
      video.pause()
    }
  }, [isPlaying])

  return (
    <div className={`h-full w-full overflow-hidden bg-[var(--bg-deep)] ${className}`}>
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        autoPlay={isPlaying}
        loop
        muted={isMuted}
        playsInline
        preload="metadata"
        src={src}
        aria-hidden="true"
      />
    </div>
  )
}

export default Video
