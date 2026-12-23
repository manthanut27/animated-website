import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  MapPin,
  Sun,
  Calendar,
  X,
} from 'lucide-react';
import NatureCard from '../componets/Nature/NatureCard';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const NATURE_FRAMES = [
  {
    id: 'nat-01',
    index: 1,
    src: '/images/nature1.jpg',
    alt: 'Mount Fuji reflected in calm water framed by pink cherry blossoms at dawn',
    title: 'Kawaguchiko dawn reflection',
    caption: 'Snow cone mirrored in still water between spring blossom branches',
    category: 'Water',
    location: 'Yamanashi Prefecture',
    light: 'First light',
    season: 'Spring',
    note: 'Quiet early exposure taken before surface wind breaks the mirror line across the southern shore.',
  },
  {
    id: 'nat-02',
    index: 2,
    src: '/images/nature2.jpg',
    alt: 'Five-story Chureito pagoda above blooming cherry trees with Mount Fuji at dusk',
    title: 'Pagoda above cherry canopy',
    caption: 'Timber eaves overlooking hillside sakura and the twilight ridge',
    category: 'Sanctuary',
    location: 'Fujiyoshida',
    light: 'Blue hour',
    season: 'Spring',
    note: 'Low ambient light balances the warm lantern glow inside the eaves against receding cloud bands.',
  },
  {
    id: 'nat-03',
    index: 3,
    src: '/images/nature3.jpg',
    alt: 'Illuminated red Tokyo Tower rising above temple roofs and city skyline at sunset',
    title: 'Tokyo dusk skyline',
    caption: 'Steel lattice tower rising above temple grounds as evening settles',
    category: 'Horizon',
    location: 'Minato, Tokyo',
    light: 'Sunset',
    season: 'Autumn',
    note: 'Elevated vantage pairing traditional dark tile roofs in the foreground with illuminated glass towers.',
  },
  {
    id: 'nat-04',
    index: 4,
    src: '/images/nature4.jpg',
    alt: 'Tokyo skyline with glowing tower and snow-capped Mount Fuji on the horizon',
    title: 'City towers and distant peak',
    caption: 'Clear winter air compressing the skyline against the volcanic slope',
    category: 'Horizon',
    location: 'Tokyo',
    light: 'Golden hour',
    season: 'Winter',
    note: 'Seasonal dry air reveals the ridge line behind central high-rises roughly one hundred kilometers away.',
  },
  {
    id: 'nat-05',
    index: 5,
    src: '/images/nature5.jpg',
    alt: 'Vermilion torii gate on a rocky ridge overlooking a lake and Mount Fuji at twilight',
    title: 'Hillside torii at twilight',
    caption: 'Shrine gate framing the valley shoreline and fading horizon',
    category: 'Sanctuary',
    location: 'Shizuoka',
    light: 'Last light',
    season: 'Late autumn',
    note: 'Silhouette study using the ridge gate to anchor the wide water basin and distant snowline.',
  },
  {
    id: 'nat-06',
    index: 6,
    src: '/images/nature6.jpg',
    alt: 'Mount Fuji seen across a blue morning lake framed by blooming sakura branches',
    title: 'Sakura frame over clear lake',
    caption: 'Morning sun catching blossoms above a quiet mountain shoreline',
    category: 'Water',
    location: 'Kawaguchiko',
    light: 'Morning',
    season: 'Spring',
    note: 'Bright cool morning tone with thin valley mist lingering along the opposite bank.',
  },
];

const CATEGORIES = ['All', 'Water', 'Sanctuary', 'Horizon'];

const padIndex = (value) => String(value).padStart(2, '0');

const Nature = () => {
  const containerRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedId, setSelectedId] = useState(null);

  const filteredFrames = useMemo(() => {
    if (activeCategory === 'All') return NATURE_FRAMES;
    return NATURE_FRAMES.filter((frame) => frame.category === activeCategory);
  }, [activeCategory]);

  const totalPad = padIndex(NATURE_FRAMES.length);

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return filteredFrames.findIndex((frame) => frame.id === selectedId);
  }, [filteredFrames, selectedId]);

  const activeFrame = selectedIndex >= 0 ? filteredFrames[selectedIndex] : null;

  const handleClose = useCallback(() => setSelectedId(null), []);

  const handlePrev = useCallback(() => {
    if (filteredFrames.length <= 1 || selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + filteredFrames.length) % filteredFrames.length;
    setSelectedId(filteredFrames[prevIdx].id);
  }, [filteredFrames, selectedIndex]);

  const handleNext = useCallback(() => {
    if (filteredFrames.length <= 1 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % filteredFrames.length;
    setSelectedId(filteredFrames[nextIdx].id);
  }, [filteredFrames, selectedIndex]);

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

      const items = gsap.utils.toArray('.nature-item');
      if (!items.length) return;

      gsap.fromTo(
        items,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '.nature-grid',
            start: 'top 90%',
            once: true,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [activeCategory, viewMode] }
  );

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
              Archive 02 · Landscape &amp; dusk frames
            </p>
            <p className="archive-index tabular-nums">
              {padIndex(filteredFrames.length)} / {totalPad} shown
            </p>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight text-text-primary leading-none">
                Nature
              </h1>
              <p className="mt-3 max-w-xl text-sm sm:text-base text-text-secondary leading-relaxed">
                Quiet observations of volcanic horizons, still lakes, and twilight sanctuaries across Japan.
              </p>
            </div>
          </div>
        </header>

        {/* Controls bar */}
        <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <nav aria-label="Filter frames by category" className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const count =
                category === 'All'
                  ? NATURE_FRAMES.length
                  : NATURE_FRAMES.filter((item) => item.category === category).length;
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-[var(--radius-md)] border text-sm transition-surface cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-text-primary'
                      : 'bg-surface border-[var(--border)] text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                  }`}
                >
                  <span>{category}</span>
                  <span className="font-mono-tabular text-xs text-text-muted">
                    {padIndex(count)}
                  </span>
                </button>
              );
            })}
          </nav>

          <div
            role="group"
            aria-label="Layout view"
            className="inline-flex items-center self-start sm:self-auto p-1 rounded-[var(--radius-md)] bg-surface border border-[var(--border)]"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[var(--radius-xs)] text-xs transition-surface cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-surface-raised text-text-primary'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <LayoutGrid size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[var(--radius-xs)] text-xs transition-surface cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-surface-raised text-text-primary'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <List size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Archive grid / list */}
        <div
          className={
            viewMode === 'grid'
              ? 'nature-grid grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 pt-2'
              : 'nature-grid flex flex-col gap-3 pt-2'
          }
        >
          {filteredFrames.map((item) => (
            <NatureCard
              key={item.id}
              item={item}
              indexLabel={padIndex(item.index)}
              totalLabel={totalPad}
              viewMode={viewMode}
              onOpen={(frame) => setSelectedId(frame.id)}
            />
          ))}
        </div>
      </div>

      {/* Inspector / Lightbox Modal */}
      {activeFrame && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111112]/90 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="nature-lightbox-title"
          onClick={handleClose}
        >
          <div
            className="relative w-full max-w-5xl max-h-[90svh] overflow-y-auto rounded-[var(--radius-xl)] bg-surface hairline-frame p-3 sm:p-4"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Top bar */}
            <div className="flex items-center justify-between gap-4 px-1 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-3">
                <span className="archive-index tabular-nums">
                  {padIndex(activeFrame.index)} / {totalPad}
                </span>
                <span className="text-xs text-text-muted">{activeFrame.category}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-text-muted mr-2">
                  <kbd className="keycap">&larr;</kbd>
                  <kbd className="keycap">&rarr;</kbd>
                  <span>or</span>
                  <kbd className="keycap">Esc</kbd>
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous frame"
                  disabled={filteredFrames.length <= 1}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-[var(--radius-md)] border border-[var(--border)] bg-surface-raised text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)] disabled:opacity-40 transition-surface cursor-pointer"
                >
                  <ChevronLeft size={16} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next frame"
                  disabled={filteredFrames.length <= 1}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-[var(--radius-md)] border border-[var(--border)] bg-surface-raised text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)] disabled:opacity-40 transition-surface cursor-pointer"
                >
                  <ChevronRight size={16} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close inspector"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-[var(--radius-md)] border border-[var(--border)] bg-surface-raised text-text-secondary hover:text-text-primary hover:border-[var(--border-strong)] transition-surface cursor-pointer"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="mt-3 grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5 items-start">
              <div className="overflow-hidden rounded-[var(--radius-md)] bg-bg-deep">
                <img
                  src={activeFrame.src}
                  alt={activeFrame.alt}
                  className="w-full max-h-[62svh] object-contain mx-auto"
                />
              </div>

              <div className="flex flex-col gap-5 px-1 py-1">
                <div>
                  <h2
                    id="nature-lightbox-title"
                    className="text-xl sm:text-2xl font-medium text-text-primary leading-snug"
                  >
                    {activeFrame.title}
                  </h2>
                  <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                    {activeFrame.caption}
                  </p>
                </div>

                <dl className="border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-2 text-xs text-text-muted">
                      <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
                      Location
                    </dt>
                    <dd className="text-sm text-text-primary text-right">
                      {activeFrame.location}
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-2 text-xs text-text-muted">
                      <Sun size={14} strokeWidth={1.5} aria-hidden="true" />
                      Light
                    </dt>
                    <dd className="text-sm text-text-primary text-right">
                      {activeFrame.light}
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-2 text-xs text-text-muted">
                      <Calendar size={14} strokeWidth={1.5} aria-hidden="true" />
                      Season
                    </dt>
                    <dd className="text-sm text-text-primary text-right">
                      {activeFrame.season}
                    </dd>
                  </div>
                </dl>

                <div className="rounded-[var(--radius-md)] bg-bg-deep border border-[var(--border-subtle)] p-3.5">
                  <p className="text-xs text-text-muted mb-1.5">Archive note</p>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {activeFrame.note}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Nature;
