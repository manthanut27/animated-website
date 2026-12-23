import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpDown,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Grid3x3,
  X,
} from 'lucide-react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STORAGE_KEY = 'archive-saved-gallery-frames';

const GALLERY_FRAMES = [
  {
    id: 'gal-01',
    index: 1,
    src: '/images/pic1.jpg',
    alt: 'Himeji Castle reflected in a still moat beneath pink cherry blossoms and a vermilion bridge',
    title: 'Moat reflection beneath blossoms',
    category: 'Castle & water',
    location: 'Himeji, Hyogo',
    aspect: '2:3',
    note: 'Calm moat water mirroring white plaster eaves and vermilion railings at dawn.',
  },
  {
    id: 'gal-02',
    index: 2,
    src: '/images/pic2.jpg',
    alt: 'Five-story vermilion pagoda framed by garden trees and evening clouds with birds',
    title: 'Five-story pagoda at dusk',
    category: 'Sanctuary',
    location: 'Tokyo',
    aspect: '4:5',
    note: 'Soft evening cloud drift and birds crossing above courtyard foliage.',
  },
  {
    id: 'gal-03',
    index: 3,
    src: '/images/pic3.jpg',
    alt: 'White castle keep rising behind stone ramparts and cherry blossom canopy across the moat',
    title: 'Keep behind stone ramparts',
    category: 'Castle & water',
    location: 'Himeji, Hyogo',
    aspect: '9:16',
    note: 'Morning cherry canopy framing stacked eaves and dry-laid stone walls.',
  },
  {
    id: 'gal-04',
    index: 4,
    src: '/images/pic4.jpg',
    alt: 'Vermilion torii gate rising from lake water backed by cedar forest and snow-capped Mount Fuji',
    title: 'Cedar forest torii gate',
    category: 'Fuji & shrine',
    location: 'Hakone, Kanagawa',
    aspect: '2:3',
    note: 'Waterline shrine gate framed by dense cedar slopes with Mount Fuji behind.',
  },
  {
    id: 'gal-05',
    index: 5,
    src: '/images/pic5.jpg',
    alt: 'Three-story vermilion pagoda and tiled temple eaves against pale morning clouds',
    title: 'Three-story pagoda eaves',
    category: 'Sanctuary',
    location: 'Kyoto',
    aspect: '2:3',
    note: 'Layered slate roof tiles and bright timber brackets against overcast sky.',
  },
  {
    id: 'gal-06',
    index: 6,
    src: '/images/pic6.jpg',
    alt: 'Golden pavilion Kinkaku-ji reflected above sculpted pine trees and a quiet pond',
    title: 'Golden pavilion pond',
    category: 'Sanctuary',
    location: 'Kyoto',
    aspect: '2:3',
    note: 'Gold-leaf upper tiers held above sculpted pines and still dark water.',
  },
  {
    id: 'gal-07',
    index: 7,
    src: '/images/pic7.jpg',
    alt: 'Wooden canal boat passing beneath a vermilion bridge and falling cherry petals toward a castle',
    title: 'Canal boat in spring drift',
    category: 'Castle & water',
    location: 'Himeji, Hyogo',
    aspect: '2:3',
    note: 'Oarsman guiding a wooden boat past fallen petals toward the red bridge.',
  },
];

const CATEGORIES = ['All', 'Castle & water', 'Sanctuary', 'Fuji & shrine', 'Saved'];

const padIndex = (value) => String(value).padStart(2, '0');

const readSavedIds = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const Gallery = () => {
  const containerRef = useRef(null);
  const [layout, setLayout] = useState('contact');
  const [activeFilter, setActiveFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('asc');
  const [savedIds, setSavedIds] = useState(readSavedIds);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, [savedIds]);

  const toggleSaved = useCallback((id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const visibleFrames = useMemo(() => {
    const filtered =
      activeFilter === 'All'
        ? GALLERY_FRAMES
        : activeFilter === 'Saved'
          ? GALLERY_FRAMES.filter((frame) => savedIds.includes(frame.id))
          : GALLERY_FRAMES.filter((frame) => frame.category === activeFilter);

    return sortOrder === 'asc' ? filtered : [...filtered].reverse();
  }, [activeFilter, savedIds, sortOrder]);

  const totalPad = padIndex(GALLERY_FRAMES.length);

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return visibleFrames.findIndex((frame) => frame.id === selectedId);
  }, [visibleFrames, selectedId]);

  const activeFrame = selectedIndex >= 0 ? visibleFrames[selectedIndex] : null;

  const handleClose = useCallback(() => setSelectedId(null), []);

  const handlePrev = useCallback(() => {
    if (visibleFrames.length <= 1 || selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + visibleFrames.length) % visibleFrames.length;
    setSelectedId(visibleFrames[prevIdx].id);
  }, [visibleFrames, selectedIndex]);

  const handleNext = useCallback(() => {
    if (visibleFrames.length <= 1 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % visibleFrames.length;
    setSelectedId(visibleFrames[nextIdx].id);
  }, [visibleFrames, selectedIndex]);

  useEffect(() => {
    if (!activeFrame) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleClose();
      if (event.key === 'ArrowLeft') handlePrev();
      if (event.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeFrame, handleClose, handlePrev, handleNext]);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const items = gsap.utils.toArray('.gallery-item');
      if (!items.length) return;

      gsap.fromTo(
        items,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.045,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '.gallery-surface',
            start: 'top 92%',
            once: true,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [layout, activeFilter, sortOrder] }
  );

  const countForFilter = (filterName) => {
    if (filterName === 'All') return GALLERY_FRAMES.length;
    if (filterName === 'Saved') return savedIds.length;
    return GALLERY_FRAMES.filter((item) => item.category === filterName).length;
  };

  return (
    <section
      ref={containerRef}
      className="min-h-screen w-full bg-bg text-text-primary pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        {/* Editorial header */}
        <header className="pb-8 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="archive-index">
              Archive 03 · Contact sheet &amp; stills
            </p>
            <p className="archive-index tabular-nums">
              {padIndex(visibleFrames.length)} / {totalPad} frames
            </p>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight text-text-primary leading-none">
                Gallery
              </h1>
              <p className="mt-3 max-w-xl text-sm sm:text-base text-text-secondary leading-relaxed">
                Portrait plates from Himeji, Hakone, Kyoto, and Tokyo. Bookmark frames to build a personal selection.
              </p>
            </div>
          </div>
        </header>

        {/* Controls */}
        <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <nav
            aria-label="Filter gallery frames"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((filterName) => {
              const isActive = activeFilter === filterName;
              const isSavedTab = filterName === 'Saved';

              return (
                <button
                  key={filterName}
                  type="button"
                  onClick={() => setActiveFilter(filterName)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-[var(--radius-md)] border text-sm transition-surface cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-text-primary'
                      : 'bg-surface border-[var(--border)] text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                  }`}
                >
                  {isSavedTab && (
                    <Bookmark
                      size={14}
                      strokeWidth={1.5}
                      className={savedIds.length > 0 ? 'text-accent fill-accent/25' : ''}
                      aria-hidden="true"
                    />
                  )}
                  <span>{filterName}</span>
                  <span className="font-mono-tabular text-xs text-text-muted">
                    {padIndex(countForFilter(filterName))}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-surface text-xs text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-surface cursor-pointer"
              aria-label={`Sort order: ${sortOrder === 'asc' ? 'index ascending' : 'index descending'}`}
            >
              <ArrowUpDown size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>{sortOrder === 'asc' ? 'Index order' : 'Reverse'}</span>
            </button>

            <div
              role="group"
              aria-label="Gallery layout"
              className="inline-flex items-center p-1 rounded-[var(--radius-md)] bg-surface border border-[var(--border)]"
            >
              <button
                type="button"
                onClick={() => setLayout('contact')}
                aria-pressed={layout === 'contact'}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[var(--radius-xs)] text-xs transition-surface cursor-pointer ${
                  layout === 'contact'
                    ? 'bg-surface-raised text-text-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                <Grid3x3 size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>Contact sheet</span>
              </button>
              <button
                type="button"
                onClick={() => setLayout('editorial')}
                aria-pressed={layout === 'editorial'}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[var(--radius-xs)] text-xs transition-surface cursor-pointer ${
                  layout === 'editorial'
                    ? 'bg-surface-raised text-text-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                <Columns2 size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>Editorial</span>
              </button>
            </div>
          </div>
        </div>

        {/* Empty state for Saved */}
        {visibleFrames.length === 0 ? (
          <div className="mt-6 rounded-[var(--radius-lg)] bg-surface hairline-frame px-6 py-16 text-center">
            <Bookmark
              size={24}
              strokeWidth={1.5}
              className="mx-auto text-text-muted mb-3"
              aria-hidden="true"
            />
            <h2 className="text-base font-medium text-text-primary">
              No saved frames yet
            </h2>
            <p className="mt-1.5 text-sm text-text-secondary max-w-sm mx-auto">
              Use the bookmark icon on any plate to keep a shortlist in this browser.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('All')}
              className="mt-5 inline-flex items-center justify-center h-9 px-4 rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-sm text-text-primary hover:bg-surface-hover transition-surface cursor-pointer"
            >
              Show all frames
            </button>
          </div>
        ) : layout === 'contact' ? (
          <div className="gallery-surface grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-2">
            {visibleFrames.map((frame) => {
              const isSaved = savedIds.includes(frame.id);
              const idxLabel = padIndex(frame.index);

              return (
                <article
                  key={frame.id}
                  className="gallery-item group flex flex-col p-2.5 rounded-[var(--radius-lg)] bg-surface hairline-frame hover:bg-surface-raised hover:border-[var(--border-strong)] transition-surface"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(frame.id)}
                    aria-label={`Open ${frame.title}, frame ${idxLabel} of ${totalPad}`}
                    className="relative w-full aspect-[3/4] overflow-hidden rounded-[var(--radius-sm)] bg-bg-deep text-left cursor-pointer"
                  >
                    <img
                      src={frame.src}
                      alt={frame.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-media group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="pt-3 px-0.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="archive-index mb-1">
                        {idxLabel} / {totalPad}
                      </p>
                      <h3 className="text-sm font-medium text-text-primary truncate">
                        {frame.title}
                      </h3>
                      <p className="text-xs text-text-muted mt-0.5 truncate">
                        {frame.location}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaved(frame.id)}
                      aria-label={isSaved ? `Remove ${frame.title} from saved` : `Save ${frame.title}`}
                      aria-pressed={isSaved}
                      className={`inline-flex items-center justify-center h-8 w-8 shrink-0 rounded-[var(--radius-md)] border transition-surface cursor-pointer ${
                        isSaved
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-accent'
                          : 'border-[var(--border)] bg-bg-deep/60 text-text-muted hover:text-text-primary hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <Bookmark
                        size={15}
                        strokeWidth={1.5}
                        className={isSaved ? 'fill-current' : ''}
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="gallery-surface flex flex-col gap-6 pt-2">
            {visibleFrames.map((frame, i) => {
              const isSaved = savedIds.includes(frame.id);
              const idxLabel = padIndex(frame.index);
              const isReversed = i % 2 === 1;

              return (
                <article
                  key={frame.id}
                  className="gallery-item group grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 p-3 sm:p-4 rounded-[var(--radius-lg)] bg-surface hairline-frame hover:border-[var(--border-strong)] transition-surface items-center"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(frame.id)}
                    aria-label={`Open ${frame.title}, frame ${idxLabel} of ${totalPad}`}
                    className={`md:col-span-6 relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-sm)] bg-bg-deep cursor-pointer ${
                      isReversed ? 'md:order-2' : ''
                    }`}
                  >
                    <img
                      src={frame.src}
                      alt={frame.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-media group-hover:scale-[1.03]"
                    />
                  </button>

                  <div
                    className={`md:col-span-6 flex flex-col justify-between gap-6 px-1 sm:px-3 ${
                      isReversed ? 'md:order-1' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="archive-index">
                          {idxLabel} / {totalPad}
                        </span>
                        <span className="text-xs text-text-muted">{frame.category}</span>
                      </div>

                      <h2 className="font-display text-2xl sm:text-3xl text-text-primary leading-tight">
                        {frame.title}
                      </h2>

                      <p className="mt-3 text-sm sm:text-base text-text-secondary leading-relaxed max-w-md">
                        {frame.note}
                      </p>

                      <dl className="mt-6 border-t border-[var(--border-subtle)] pt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs">
                        <div>
                          <dt className="text-text-muted">Location</dt>
                          <dd className="text-text-primary mt-0.5">{frame.location}</dd>
                        </div>
                        <div>
                          <dt className="text-text-muted">Frame ratio</dt>
                          <dd className="text-text-primary font-mono-tabular mt-0.5">
                            {frame.aspect}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedId(frame.id)}
                        className="inline-flex items-center justify-center h-9 px-4 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-surface-raised text-sm text-text-primary hover:bg-surface-hover transition-surface cursor-pointer"
                      >
                        Open plate
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSaved(frame.id)}
                        aria-pressed={isSaved}
                        className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-[var(--radius-md)] border text-sm transition-surface cursor-pointer ${
                          isSaved
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-accent'
                            : 'border-[var(--border)] bg-surface text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <Bookmark
                          size={15}
                          strokeWidth={1.5}
                          className={isSaved ? 'fill-current' : ''}
                          aria-hidden="true"
                        />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox with filmstrip thumbnails */}
      {activeFrame && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-3 sm:p-6 bg-[#111112]/92 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          onClick={handleClose}
        >
          <div
            className="w-full max-w-5xl max-h-[92svh] flex flex-col rounded-[var(--radius-xl)] bg-surface hairline-frame p-3 sm:p-4 overflow-hidden"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Lightbox header */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)] shrink-0">
              <div className="min-w-0 flex items-center gap-3">
                <span className="archive-index tabular-nums shrink-0">
                  {padIndex(selectedIndex + 1)} / {padIndex(visibleFrames.length)}
                </span>
                <h2
                  id="gallery-lightbox-title"
                  className="text-sm sm:text-base font-medium text-text-primary truncate"
                >
                  {activeFrame.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleSaved(activeFrame.id)}
                  aria-pressed={savedIds.includes(activeFrame.id)}
                  aria-label={
                    savedIds.includes(activeFrame.id)
                      ? `Remove ${activeFrame.title} from saved`
                      : `Save ${activeFrame.title}`
                  }
                  className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-md)] border text-xs transition-surface cursor-pointer ${
                    savedIds.includes(activeFrame.id)
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-accent'
                      : 'border-[var(--border)] bg-surface-raised text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Bookmark
                    size={15}
                    strokeWidth={1.5}
                    className={savedIds.includes(activeFrame.id) ? 'fill-current' : ''}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">
                    {savedIds.includes(activeFrame.id) ? 'Saved' : 'Save'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous plate"
                  disabled={visibleFrames.length <= 1}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-[var(--radius-md)] border border-[var(--border)] bg-surface-raised text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)] disabled:opacity-40 transition-surface cursor-pointer"
                >
                  <ChevronLeft size={16} strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next plate"
                  disabled={visibleFrames.length <= 1}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-[var(--radius-md)] border border-[var(--border)] bg-surface-raised text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)] disabled:opacity-40 transition-surface cursor-pointer"
                >
                  <ChevronRight size={16} strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close lightbox"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-[var(--radius-md)] border border-[var(--border)] bg-surface-raised text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)] transition-surface cursor-pointer"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Active plate */}
            <div className="flex-1 min-h-0 py-3 flex flex-col items-center justify-center">
              <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-[var(--radius-md)] bg-bg-deep p-2">
                <img
                  src={activeFrame.src}
                  alt={activeFrame.alt}
                  className="max-h-[56svh] w-auto max-w-full object-contain rounded-[var(--radius-xs)]"
                />
              </div>
              <div className="w-full mt-2.5 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-text-secondary">
                <p className="truncate">{activeFrame.note}</p>
                <p className="text-text-muted shrink-0">
                  {activeFrame.location} · {activeFrame.aspect}
                </p>
              </div>
            </div>

            {/* Filmstrip thumbnails */}
            <div
              className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 shrink-0"
              aria-label="Filmstrip thumbnails"
            >
              {visibleFrames.map((thumb, idx) => {
                const isCurrent = thumb.id === activeFrame.id;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setSelectedId(thumb.id)}
                    aria-label={`View frame ${padIndex(idx + 1)}: ${thumb.title}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`relative h-14 w-11 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border transition-surface cursor-pointer ${
                      isCurrent
                        ? 'border-[var(--accent)] opacity-100'
                        : 'border-[var(--border)] opacity-55 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={thumb.src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Gallery;
