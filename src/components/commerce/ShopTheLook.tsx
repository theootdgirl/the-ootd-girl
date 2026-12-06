import { useRef, useState } from 'react';
import type { PublicItem, PublicLook } from '@/lib/catalog';
import { formatPaise } from '@/lib/money';
import { SaveButton } from './SaveButton';

const MATCH_LABEL: Record<PublicItem['match'], { text: string; className: string }> = {
  exact: { text: 'Exact item', className: 'bg-ink text-paper' },
  similar: { text: 'Similar style', className: 'border border-ink text-ink' },
  unverified: { text: 'Not yet verified', className: 'border border-dashed border-ink-soft text-ink-soft' },
};

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function ShopTheLook({ look }: { look: PublicLook }) {
  const [active, setActive] = useState<string | null>(null);
  const [showDots, setShowDots] = useState(true);
  const rows = useRef(new Map<string, HTMLLIElement>());

  const select = (id: string) => {
    setActive(id);
    const row = rows.current.get(id);
    if (row) {
      row.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      row.focus({ preventScroll: true });
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-12 md:gap-10">
      <figure className="md:col-span-7 md:self-start lg:col-span-6 md:sticky md:top-24">
        <div className="relative w-full bg-paper-deep" style={{ aspectRatio: `${look.image.width} / ${look.image.height}` }}>
          <img
            src={look.image.src}
            width={look.image.width}
            height={look.image.height}
            alt={look.image.alt}
            fetchPriority="high"
            className="absolute inset-0 size-full object-contain"
          />
          {showDots &&
            look.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => select(item.id)}
                aria-label={`Item ${item.number}: ${item.label}. Show in product list`}
                aria-controls={`item-${item.id}`}
                className={`absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-sm font-semibold shadow-[0_2px_10px_rgba(36,32,31,0.25)] ring-2 transition-[transform,background-color] duration-200 hover:scale-110 motion-reduce:transition-none ${
                  active === item.id ? 'bg-ink text-paper ring-paper' : 'bg-paper/95 text-ink ring-ink/10'
                }`}
                style={{ left: `${item.hotspot.x * 100}%`, top: `${item.hotspot.y * 100}%` }}
              >
                {item.number}
              </button>
            ))}
        </div>
        <figcaption className="mt-3 flex items-center justify-between gap-4 text-xs text-ink-soft">
          <span>Tap a number to find that piece below.</span>
          <button
            type="button"
            className="inline-flex min-h-11 items-center underline underline-offset-2"
            aria-pressed={!showDots}
            onClick={() => setShowDots((v) => !v)}
          >
            {showDots ? 'Hide markers' : 'Show markers'}
          </button>
        </figcaption>
      </figure>

      <section aria-labelledby="pieces-heading" className="md:col-span-5 lg:col-span-6">
        <h2 id="pieces-heading" className="eyebrow mb-4">
          Shop the pieces · {look.items.length}
        </h2>
        <ol className="divide-y divide-line border-y border-line">
          {look.items.map((item) => {
            const match = MATCH_LABEL[item.match];
            return (
              <li
                key={item.id}
                id={`item-${item.id}`}
                tabIndex={-1}
                ref={(el) => {
                  if (el) rows.current.set(item.id, el);
                  else rows.current.delete(item.id);
                }}
                className={`flex gap-4 py-5 outline-none transition-colors duration-300 focus-visible:bg-paper-deep ${active === item.id ? 'bg-paper-deep' : ''}`}
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-ink text-sm font-semibold"
                >
                  {item.number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-ink-soft uppercase">{item.brand}</p>
                      <h3 className="mt-0.5 font-sans text-base font-medium leading-snug">{item.label}</h3>
                    </div>
                    <SaveButton id={item.id} label={item.label} />
                  </div>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`px-2 py-0.5 font-semibold ${match.className}`}>{match.text}</span>
                    <span className="text-ink-soft">at {item.merchant.name}</span>
                  </p>
                  {item.href ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <a href={item.href} target="_blank" rel="sponsored noopener" className="btn btn-primary">
                        View on {item.merchant.name}
                        <svg
                          aria-hidden="true"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M7 17 17 7M9 7h8v8" />
                        </svg>
                        <span className="sr-only">(opens retailer site in a new tab)</span>
                      </a>
                      <span className="text-sm text-ink-soft">
                        {item.pricePaise !== null ? (
                          <>Demo price {formatPaise(item.pricePaise)}</>
                        ) : (
                          <>Check price on {item.merchant.name}</>
                        )}
                      </span>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-ink-soft">Link not available right now.</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
