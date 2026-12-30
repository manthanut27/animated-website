import { Link } from 'react-router-dom'
import { ArrowRight, Orbit, Pause, Play, Volume2, VolumeX } from 'lucide-react'

const HomeTop = ({ isPlaying, onTogglePlay, isMuted, onToggleMute }) => {
  return (
    <div className="flex w-full flex-col gap-6 lg:gap-7">
      <div className="home-enter flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-2 font-mono-tabular text-[var(--text-primary)]">
          <span className="text-[var(--accent)]">Reel 01</span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            /
          </span>
          <span>{isPlaying ? 'Playing' : 'Paused'}</span>
        </span>
        <span
          className="hidden h-3 w-px bg-[var(--border-strong)] sm:inline-block"
          aria-hidden="true"
        />
        <span className="text-[var(--text-secondary)]">
          Seasonal field archive · Japan
        </span>
      </div>

      <div className="max-w-xl">
        <h1 className="home-enter font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.04] tracking-tight text-[var(--text-primary)]">
          Quiet landscapes and motion studies
        </h1>
        <p className="home-enter mt-5 max-w-lg text-[15px] leading-[1.6] text-[var(--text-secondary)] sm:text-[16px]">
          An observational archive of shifting canopy light, still water, and
          warm slate terrain collected across reels and contact-sheet plates.
        </p>
      </div>

      <div className="home-enter flex flex-wrap items-center gap-3">
        <Link
          to="/nature"
          className="inline-flex h-11 items-center gap-2.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 text-[14px] font-medium text-[var(--accent-ink)] transition-surface hover:bg-[var(--accent-hover)]"
        >
          <span>Explore Nature</span>
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </Link>

        <Link
          to="/gallery"
          className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-[rgba(236,235,230,0.2)] bg-[rgba(22,22,23,0.58)] px-5 text-[14px] font-medium text-[var(--text-primary)] backdrop-blur-sm transition-surface hover:border-[rgba(236,235,230,0.34)] hover:bg-[rgba(36,36,39,0.72)]"
        >
          <span>View Gallery</span>
        </Link>

        <div
          className="ml-0 flex items-center gap-2 sm:ml-1"
          role="group"
          aria-label="Background reel controls"
        >
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause background reel' : 'Play background reel'}
            aria-pressed={!isPlaying}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] border border-[rgba(236,235,230,0.16)] bg-[rgba(22,22,23,0.58)] text-[var(--text-primary)] backdrop-blur-sm transition-surface hover:border-[rgba(236,235,230,0.3)] hover:bg-[rgba(36,36,39,0.76)]"
          >
            {isPlaying ? (
              <Pause size={16} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Play size={16} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute background reel' : 'Mute background reel'}
            aria-pressed={!isMuted}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] border border-[rgba(236,235,230,0.16)] bg-[rgba(22,22,23,0.58)] text-[var(--text-primary)] backdrop-blur-sm transition-surface hover:border-[rgba(236,235,230,0.3)] hover:bg-[rgba(36,36,39,0.76)]"
          >
            {isMuted ? (
              <VolumeX size={16} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Volume2 size={16} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <p className="home-enter inline-flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
        <Orbit size={14} strokeWidth={1.5} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <span>Hover a frame to spin the 3D loop</span>
      </p>
    </div>
  )
}

export default HomeTop
