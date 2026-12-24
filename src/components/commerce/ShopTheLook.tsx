import React, { useRef, useState, type ReactNode } from 'react';
import type { PublicItem, PublicLook } from '@/lib/catalog';
import { formatPaise } from '@/lib/money';
import { SaveButton } from './SaveButton';

const MATCH_LABEL: Record<PublicItem['match'], string> = {
  exact: 'Exact item',
  similar: 'Similar style',
  unverified: 'Not yet verified',
};

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Photo with numbered markers on one side, the shoppable pieces on the other. */
export default function ShopTheLook({ look, children }: { look: PublicLook; children?: ReactNode }) {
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
      <figure className="md:sticky md:top-28 md:col-span-6 md:self-start lg:col-span-5">
        <div className="swatch-cloth px-2 md:px-3">
          <div
            className="relative w-full overflow-hidden rounded-[3px] bg-gulabi"
            style={{ aspectRatio: `${look.image.width} / ${look.image.height}` }}
          >
            <img
              src={look.image.src}
              srcSet={look.image.srcset}
              sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
              width={look.image.width}
              height={look.image.height}
              alt={look.image.alt}
              fetchPriority="high"
              className="absolute inset-0 size-full object-cover"
            />
            {showDots &&
              look.items.map((item, i) => {
                if (!item.hotspot) return null;
                const on = active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => select(item.id)}
                    aria-label={`Item ${item.number}: ${item.label}. Show in product list`}
                    aria-controls={`item-${item.id}`}
                    className="group absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                    style={{ left: `${item.hotspot.x * 100}%`, top: `${item.hotspot.y * 100}%` }}
                  >
                    <span
                      aria-hidden="true"
                      className={`stamp stamp--round press tabular transition-[background-color,color] duration-300 ${
                        on ? '!bg-madder !text-mulmul' : 'group-hover:!bg-gulabi'
                      }`}
                      style={{ '--tilt': '0deg', '--d': i } as React.CSSProperties}
                    >
                      {item.number}
                    </span>
                  </button>
                );
              })}
          </div>
          <figcaption className="mt-2 flex items-center justify-between gap-4 px-0.5 text-[0.85rem] text-stone">
            <span>
              <a href={look.instagram} className="link" rel="noopener" target="_blank">
                Find this post on Instagram
              </a>
              {look.aiGenerated && ' · AI-assisted image'}
            </span>
            {look.items.some((item) => item.hotspot) && (
              <button
                type="button"
                className="inline-flex min-h-11 items-center font-semibold text-neel underline-offset-2 hover:underline"
                aria-pressed={!showDots}
                onClick={() => setShowDots((v) => !v)}
              >
                {showDots ? 'Hide numbers' : 'Show numbers'}
              </button>
            )}
          </figcaption>
        </div>
      </figure>

      <div className="md:col-span-6 lg:col-span-7">
        {children}
        <section aria-labelledby="pieces-heading" className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 id="pieces-heading" className="text-3xl">
              Shop this look
            </h2>
            <span className="text-sm text-stone">{look.items.length} pieces</span>
          </div>
          {look.items.some((item) => item.hotspot) && (
            <p className="mt-1 text-[0.95rem] text-ink-soft">Tap a number on the photo to jump to that piece.</p>
          )}
          <ol className="mt-5 space-y-3">
            {look.items.map((item) => {
              const on = active === item.id;
              return (
                <li
                  key={item.id}
                  id={`item-${item.id}`}
                  tabIndex={-1}
                  ref={(el) => {
                    if (el) rows.current.set(item.id, el);
                    else rows.current.delete(item.id);
                  }}
                  className={`grid scroll-mt-28 grid-cols-[112px_1fr] gap-4 rounded-md border-[1.5px] p-3 outline-none transition-colors duration-500 focus-visible:border-madder sm:grid-cols-[144px_1fr] ${
                    on ? 'border-madder bg-mulmul' : 'border-thread bg-mulmul'
                  }`}
                >
                  <div className="relative">
                    <ul
                      className="relative flex snap-x snap-mandatory gap-1 overflow-x-auto rounded-[3px] [scrollbar-width:none]"
                      aria-label={`${item.label} photos`}
                      tabIndex={0}
                    >
                      {item.images.map((img, n) => (
                        <li key={img.src} className="aspect-[3/4] w-full shrink-0 snap-start overflow-hidden rounded-[3px] bg-gulabi">
                          <img
                            src={img.src}
                            srcSet={img.srcset}
                            sizes="240px"
                            alt={n === 0 ? `${item.label} by ${item.brand}` : `${item.label}, photo ${n + 1} of ${item.images.length}`}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover"
                          />
                        </li>
                      ))}
                    </ul>
                    <span
                      aria-hidden="true"
                      className="stamp stamp--round tabular absolute -top-1.5 -left-1.5 !text-[0.7rem]"
                      style={{ '--tilt': '0deg' } as React.CSSProperties}
                    >
                      {item.number}
                    </span>
                    {item.images.length > 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute right-1 bottom-1 rounded-[3px] bg-mulmul/95 px-1.5 pt-px text-[0.72rem] font-semibold text-ink"
                      >
                        {item.images.length} photos ›
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[0.8rem] leading-tight text-stone">
                          {item.brand} · {item.merchant.name}
                        </p>
                        <h3 className="mt-1 text-[1.02rem] leading-snug font-semibold">{item.label}</h3>
                      </div>
                      <SaveButton id={item.id} label={item.label} compact />
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm">
                      {item.href ? (
                        item.pricePaise !== null ? (
                          <>
                            <span>
                              <span className="tag tabular text-[0.95rem]">{formatPaise(item.pricePaise)}</span> on {item.merchant.name}
                            </span>
                            {item.wasPaise !== null && (
                              <>
                                <s className="tabular text-stone">
                                  <span className="sr-only">was </span>
                                  {formatPaise(item.wasPaise)}
                                </s>
                                <span className="stamp" style={{ '--tilt': '-3deg' } as React.CSSProperties}>
                                  Price dropped
                                </span>
                              </>
                            )}
                            {item.inStock === false && (
                              <span className="stamp stamp--ink" style={{ '--tilt': '2deg' } as React.CSSProperties}>
                                Out of stock
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-ink-soft">Check price on {item.merchant.name}</span>
                        )
                      ) : (
                        <span className="text-stone">Link not available right now.</span>
                      )}
                      <span className="text-stone">{MATCH_LABEL[item.match]}</span>
                    </p>
                    {item.href && (
                      <a href={item.href} target="_blank" rel="sponsored noopener" className="cta mt-3 self-start text-sm">
                        View on {item.merchant.name}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="cta-arrow size-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                        <span className="sr-only">(opens retailer site in a new tab)</span>
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
