import { ArrowUpRight } from 'lucide-react';

const NatureCard = ({ item, indexLabel, totalLabel, viewMode = 'grid', onOpen }) => {
  const isList = viewMode === 'list';

  if (isList) {
    return (
      <article className="nature-item">
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="group w-full text-left flex flex-col sm:flex-row sm:items-center gap-4 p-3 rounded-[var(--radius-lg)] bg-surface hairline-frame hover:bg-surface-raised hover:border-[var(--border-strong)] transition-surface cursor-pointer"
          aria-label={`Inspect ${item.title}, frame ${indexLabel} of ${totalLabel}`}
        >
          <div className="relative w-full sm:w-44 aspect-[16/10] shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-bg-deep">
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-media group-hover:scale-[1.03]"
            />
          </div>

          <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-1.5">
                <span className="archive-index">
                  {indexLabel} / {totalLabel}
                </span>
                <span className="text-xs text-text-muted">{item.category}</span>
              </div>
              <h3 className="text-base font-medium text-text-primary truncate">
                {item.title}
              </h3>
              <p className="text-sm text-text-secondary mt-0.5 line-clamp-1">
                {item.caption}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)]">
              <div className="text-left sm:text-right">
                <p className="text-xs text-text-secondary">{item.location}</p>
                <p className="text-xs text-text-muted mt-0.5">{item.light}</p>
              </div>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center h-8 w-8 rounded-[var(--radius-md)] border border-[var(--border)] text-text-secondary group-hover:text-text-primary group-hover:border-[var(--border-strong)] transition-surface"
              >
                <ArrowUpRight size={16} strokeWidth={1.5} />
              </span>
            </div>
          </div>
        </button>
      </article>
    );
  }

  return (
    <article className="nature-item h-full">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="group h-full w-full text-left flex flex-col p-2.5 rounded-[var(--radius-lg)] bg-surface hairline-frame hover:bg-surface-raised hover:border-[var(--border-strong)] transition-surface cursor-pointer"
        aria-label={`Inspect ${item.title}, frame ${indexLabel} of ${totalLabel}`}
      >
        <div className="relative w-full aspect-[16/10] overflow-hidden rounded-[var(--radius-sm)] bg-bg-deep">
          <img
            src={item.src}
            alt={item.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-media group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111112]/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-panel" />
        </div>

        <div className="flex flex-1 flex-col justify-between pt-3 px-1 pb-1">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="archive-index">
                {indexLabel} / {totalLabel}
              </span>
              <span className="text-xs text-text-muted">{item.category}</span>
            </div>
            <h3 className="text-base font-medium text-text-primary leading-snug">
              {item.title}
            </h3>
            <p className="text-sm text-text-secondary mt-1 line-clamp-2 leading-relaxed">
              {item.caption}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <span className="text-xs text-text-muted truncate">{item.location}</span>
            <span className="inline-flex items-center gap-1 text-xs text-text-secondary group-hover:text-accent transition-surface shrink-0">
              Inspect
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
};

export default NatureCard;
